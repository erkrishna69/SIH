import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Eye, EyeOff, Shuffle, AlertCircle, Check } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Officer, Role } from '../../../types/admin.types';
import { OfficerAvatar } from './OfficerAvatar';

interface OfficerFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  officer?: Officer | null;
  onClose: () => void;
  onSuccess: () => void;
}

const JURISDICTION_OPTIONS = [
  'North Regional Division',
  'Central Inspection Division',
  'South Zonal Command',
  'East Regional Division',
  'West Regional Division',
  'HQ Zonal Command',
  'CENTRAL_HQ',
];

export const OfficerFormModal: React.FC<OfficerFormModalProps> = ({
  isOpen,
  mode,
  officer,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [jurisdictionZone, setJurisdictionZone] = useState('North Regional Division');
  const [role, setRole] = useState<Role>('OFFICER');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  // Photo state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const generateRandomPin = () => {
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    setPin(random);
  };

  // Reset or populate state when modal opens/changes
  useEffect(() => {
    if (!isOpen) {
      setName('');
      setEmail('');
      setBadgeNumber('');
      setJurisdictionZone('North Regional Division');
      setRole('OFFICER');
      setPin('');
      setSelectedFile(null);
      setPreviewUrl(null);
      setErrorMessage(null);
      return;
    }

    if (mode === 'edit' && officer) {
      setName(officer.name || '');
      setEmail(officer.email || '');
      setBadgeNumber(officer.badgeNumber || '');
      setJurisdictionZone(officer.jurisdictionZone || 'North Regional Division');
      setRole(officer.role || 'OFFICER');
      setPreviewUrl(officer.avatar?.url || null);
      setSelectedFile(null);
      setErrorMessage(null);
    } else {
      // In create mode: generate a random initial 6-digit PIN
      generateRandomPin();
      setName('');
      setEmail('');
      setBadgeNumber('');
      setJurisdictionZone('North Regional Division');
      setRole('OFFICER');
      setSelectedFile(null);
      setPreviewUrl(null);
      setErrorMessage(null);
    }
  }, [isOpen, mode, officer]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // MIME check
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Invalid image type. Only JPEG, PNG, and WebP are allowed.');
      return;
    }

    // Size check (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 5 MB limit.');
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreviewUrl(mode === 'edit' && officer?.avatar?.url ? officer.avatar.url : null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Basic validation
    if (!name.trim()) {
      setErrorMessage('Full name is required.');
      return;
    }
    if (!badgeNumber.trim()) {
      setErrorMessage('Badge number is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('A valid email address is required.');
      return;
    }
    if (mode === 'create') {
      if (!pin || pin.length < 4) {
        setErrorMessage('Temporary PIN must be at least 4 digits (6 recommended).');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (mode === 'create') {
        const createRes = await AdminService.createOfficer({
          name: name.trim(),
          email: email.trim(),
          badgeNumber: badgeNumber.trim().toUpperCase(),
          jurisdictionZone,
          role,
          pin,
        });

        if (!createRes.success || !createRes.data) {
          throw new Error(createRes.error || 'Failed to register officer.');
        }

        const newOfficer = createRes.data;

        // If a photo was selected, upload it to Cloudinary
        if (selectedFile) {
          try {
            const base64Data = await readFileAsDataUrl(selectedFile);
            await AdminService.uploadOfficerPhoto(newOfficer.id, base64Data);
          } catch (uploadErr: any) {
            console.warn('Officer created but photo upload failed:', uploadErr);
          }
        }
      } else if (mode === 'edit' && officer) {
        const updateRes = await AdminService.updateOfficer(officer.id, {
          name: name.trim(),
          email: email.trim(),
          badgeNumber: badgeNumber.trim().toUpperCase(),
          jurisdictionZone,
          role,
        });

        if (!updateRes.success) {
          throw new Error(updateRes.error || 'Failed to update officer profile.');
        }

        // If a new photo was selected, upload it
        if (selectedFile) {
          const base64Data = await readFileAsDataUrl(selectedFile);
          const photoRes = await AdminService.uploadOfficerPhoto(officer.id, base64Data);
          if (!photoRes.success) {
            throw new Error(photoRes.error || 'Profile updated but photo upload failed.');
          }
        }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Operation failed. Please verify permissions.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel max-w-xl w-full flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-n-border bg-n-surface">
          <div>
            <h3 className="text-base font-bold text-n-text-primary tracking-wide">
              {mode === 'create' ? 'Register Field Officer' : 'Edit Officer Profile'}
            </h3>
            <p className="text-xs text-n-text-muted mt-0.5">
              {mode === 'create'
                ? 'Provision officer credentials, regional deployment, and photo profile'
                : `Updating credentials for ${officer?.officerId || officer?.name}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-n-text-muted hover:text-n-text-primary hover:bg-n-elevated transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {/* Profile Photo Upload Section */}
          <div className="p-4 rounded-xl bg-n-surface border border-n-border flex items-center gap-5">
            <div className="relative group shrink-0">
              {previewUrl ? (
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-500/60 shadow-md">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <OfficerAvatar name={name || 'Field Officer'} size="lg" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-n-text-primary">
                Official Profile Photograph
              </div>
              <p className="text-2xs text-n-text-muted mt-0.5">
                JPEG, PNG, or WebP up to 5 MB. Stored securely on Cloudinary CDN.
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-n-surface hover:bg-n-elevated text-n-text-secondary hover:text-n-text-primary text-xs font-medium border border-n-border transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {selectedFile ? 'Change photo' : 'Upload photo'}
                </button>

                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="px-2.5 py-1.5 rounded-lg text-2xs text-n-text-muted hover:text-red-400 hover:bg-n-elevated transition-colors cursor-pointer"
                  >
                    Remove selection
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-n-text-secondary">
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Patel"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field transition-colors"
              />
            </div>

            {/* Staff ID */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-n-text-secondary">Staff ID</label>
              <input
                type="text"
                disabled
                value={mode === 'edit' ? officer?.officerId || '' : 'Auto-generated by Gateway'}
                className="w-full px-3.5 py-2 rounded-xl bg-n-elevated border border-n-border text-n-text-dim text-sm font-mono cursor-not-allowed"
              />
            </div>

            {/* Badge Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-n-text-secondary">
                Badge Number <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={badgeNumber}
                onChange={(e) => setBadgeNumber(e.target.value)}
                placeholder="e.g. DL-IND-9012"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm font-mono uppercase focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field transition-colors"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-n-text-secondary">
                Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. priya@nirikshan.gov.in"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field transition-colors"
              />
            </div>

            {/* Jurisdiction Zone */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-n-text-secondary">Jurisdiction Division</label>
              <select
                value={jurisdictionZone}
                onChange={(e) => setJurisdictionZone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm focus:outline-none focus:border-n-accent input-field transition-colors cursor-pointer"
              >
                {JURISDICTION_OPTIONS.map((zone) => (
                  <option key={zone} value={zone} className="bg-n-surface text-n-text-primary">
                    {zone}
                  </option>
                ))}
              </select>
            </div>

            {/* Authorized Role */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-n-text-secondary">Authorized Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full px-3.5 py-2 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm focus:outline-none focus:border-n-accent input-field transition-colors cursor-pointer"
              >
                <option value="OFFICER" className="bg-n-surface text-n-text-primary">
                  OFFICER (Field Inspector)
                </option>
                <option value="SUPERVISOR" className="bg-n-surface text-n-text-primary">
                  SUPERVISOR (Zonal Supervisor)
                </option>
                <option value="ADMIN" className="bg-n-surface text-n-text-primary">
                  ADMIN (System Administrator)
                </option>
              </select>
            </div>
          </div>

          {/* Temporary PIN Section (Create Mode Only) */}
          {mode === 'create' && (
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-blue-300">
                  Temporary 6-Digit Access PIN <span className="text-red-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={generateRandomPin}
                  className="text-2xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3 h-3" />
                  Generate Random
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit numeric PIN"
                  required
                  className="w-full px-3.5 py-2 pr-10 rounded-xl bg-n-surface border border-n-border text-n-text-primary text-sm font-mono tracking-widest focus:outline-none focus:border-n-accent placeholder-n-text-dim input-field transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-n-text-muted hover:text-n-text-primary cursor-pointer"
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <p className="text-2xs text-n-text-muted">
                A temporary credential will be hashed. The officer will be prompted to replace this PIN immediately upon their first login.
              </p>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-n-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium text-n-text-secondary hover:bg-n-elevated hover:text-n-text-primary transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary px-5 py-2 text-xs font-semibold flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {mode === 'create' ? 'Registering...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {mode === 'create' ? 'Register Officer' : 'Save Changes'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
