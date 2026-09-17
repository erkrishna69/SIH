/**
 * QR Code Verification Service
 * File: mobile/src/scanner/scanner.service.ts
 */

export interface QRScanResult {
  valid: boolean;
  facilityCode?: string;
  timestamp?: string;
  error?: string;
}

/**
 * Expected QR payload format: NIRIKSHAN:<FACILITY_CODE>:<OPTIONAL_SIGNATURE>
 * Examples:
 *   NIRIKSHAN:MOSJE-001:abc123def
 *   NIRIKSHAN:DEL-HOSP-012
 *
 * Facility codes must match: 3–20 alphanumeric characters and hyphens.
 *
 * SECURITY: This function strictly rejects QR codes that do not start with
 * the NIRIKSHAN prefix. Arbitrary QR codes (e.g. URLs, product barcodes)
 * must NOT be silently accepted as valid facility codes.
 */
export const validateFacilityQRCode = (scannedData: string, expectedFacilityCode?: string): QRScanResult => {
  try {
    if (!scannedData || scannedData.trim() === '') {
      return { valid: false, error: 'Empty QR code payload.' };
    }

    const trimmed = scannedData.trim();

    // Strict prefix check — only NIRIKSHAN-issued QR codes are accepted
    if (!trimmed.startsWith('NIRIKSHAN:')) {
      return {
        valid: false,
        error: 'Invalid QR code: This does not appear to be a NIRIKSHAN facility QR code. Please scan the official premises QR code.',
      };
    }

    const parts = trimmed.split(':');
    // Minimum: NIRIKSHAN:<FACILITY_CODE>
    if (parts.length < 2) {
      return {
        valid: false,
        error: 'Malformed QR code: Missing facility code segment.',
      };
    }

    const facilityCode = parts[1]?.trim();
    if (!facilityCode) {
      return {
        valid: false,
        error: 'Malformed QR code: Facility code is empty.',
      };
    }

    // Validate facility code format: 3–20 characters, alphanumeric + hyphens
    const FACILITY_CODE_REGEX = /^[A-Z0-9][A-Z0-9-]{1,18}[A-Z0-9]$/;
    if (!FACILITY_CODE_REGEX.test(facilityCode)) {
      return {
        valid: false,
        error: `Invalid facility code format: "${facilityCode}". Expected pattern like MOSJE-001 or DEL-HOSP-012.`,
      };
    }

    // Cross-check against the expected facility code when provided (task-bound scan)
    if (expectedFacilityCode && facilityCode !== expectedFacilityCode) {
      return {
        valid: false,
        error: `Mismatched QR Code: Scanned "${facilityCode}", but the assigned task requires "${expectedFacilityCode}". Please scan the correct premises QR code.`,
      };
    }

    return {
      valid: true,
      facilityCode,
      timestamp: new Date().toISOString(),
    };
  } catch (err) {
    return { valid: false, error: 'QR code parsing failed. Please try again.' };
  }
};
