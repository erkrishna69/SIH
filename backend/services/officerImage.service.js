const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Validate image payload before attempting upload
 */
function validateImagePayload(fileData) {
  if (!fileData) {
    throw new Error('No image payload provided.');
  }

  // Check data URI structure if string
  if (typeof fileData === 'string' && fileData.startsWith('data:')) {
    const mimeMatch = fileData.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    if (!mimeMatch) {
      throw new Error('Invalid image format. Expected valid Base64 data URI.');
    }
    const mime = mimeMatch[1].toLowerCase();
    if (!ALLOWED_MIME_TYPES.includes(mime)) {
      throw new Error(`Unsupported image type (${mime}). Only JPEG, PNG, and WebP are allowed.`);
    }

    // Estimate base64 byte size
    const base64Data = fileData.split(',')[1];
    const sizeInBytes = Math.ceil((base64Data.length * 3) / 4);
    if (sizeInBytes > MAX_FILE_SIZE_BYTES) {
      throw new Error('Image size exceeds maximum allowed limit of 5MB.');
    }
  }
}

/**
 * Upload profile photograph to Cloudinary with normalized 512x512 face-centered transformation
 */
async function uploadOfficerPhotoToCloudinary(fileData, officerId) {
  validateImagePayload(fileData);

  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Profile image service is not configured. Please configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend .env'
    );
  }

  const result = await cloudinary.uploader.upload(fileData, {
    folder: 'nirikshan/officers',
    public_id: `officer_${officerId}_${Date.now()}`,
    transformation: [
      { width: 512, height: 512, crop: 'fill', gravity: 'face' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

/**
 * Clean up old Cloudinary asset when an officer replaces their photo
 */
async function deleteCloudinaryAsset(publicId) {
  if (!publicId || !isCloudinaryConfigured()) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn(`[Cloudinary Cleanup Warning]: Failed to delete asset ${publicId}:`, err.message);
  }
}

module.exports = {
  uploadOfficerPhotoToCloudinary,
  deleteCloudinaryAsset,
  validateImagePayload,
};
