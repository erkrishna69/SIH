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

const REGION_OPTIONS = [
  { value: 'North Regional Division', label: 'North' },
  { value: 'Central Inspection Division', label: 'Central' },
  { value: 'South Zonal Command', label: 'South' },
  { value: 'East Regional Division', label: 'East' },
  { value: 'West Regional Division', label: 'West' },
  { value: 'HQ Zonal Command', label: 'HQ' },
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

  const generateRandomPin = () => {
    const random = Math.floor(100000 + Math.random() * 900000).toString();
    setPin(random);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // MIME check
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Invalid image type. Only JPEG, PNG, and WebP are allowed.');
      return;
    }

    // Size check: 5 MB
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('Image exceeds maximum allowed size of 5 MB.');
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === 'create') {
        const createRes = await AdminService.createOfficer({
          name: name.trim(),
          email: email.trim(),
          badgeNumber: badgeNumber.trim().toUpperCase(),
          jurisdictionZone,
          role,
          pin: pin.trim(),
        });

        if (!createRes.success || !createRes.data) {
          throw new Error(createRes.error || 'Failed to register officer.');
        }

        const newOfficer = createRes.data;

        // If a photo was selected, upload it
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0E1522]">
          <h3 className="text-base font-semibold text-white">
            {mode === 'create' ? 'Register Field Officer' : 'Edit Officer'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {/* Profile Photo Section */}
          <div className="p-4 rounded-xl bg-[#0E1522] border border-slate-800/90 flex items-center gap-5">
            <div className="relative group shrink-0">
              {previewUrl ? (
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-700 shadow-md">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <OfficerAvatar name={name || 'Field Officer'} size="lg" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-200">
                Profile Photo
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                JPG, PNG or WebP · Max 5 MB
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
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{selectedFile ? 'Change Photo' : 'Upload Photo'}</span>
                </button>

                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-rose-400 hover:bg-slate-800/60 transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Full Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Patel"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-blue-500 placeholder-slate-600 transition-colors"
              />
            </div>

            {/* Staff ID */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Staff ID</label>
              <input
                type="text"
                disabled
                value={mode === 'edit' ? officer?.officerId || '' : 'Auto-generated'}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-slate-500 text-sm font-mono cursor-not-allowed"
              />
            </div>

            {/* Badge Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Badge Number <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={badgeNumber}
                onChange={(e) => setBadgeNumber(e.target.value)}
                placeholder="e.g. DL-IND-9012"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm font-mono uppercase focus:outline-none focus:border-blue-500 placeholder-slate-600 transition-colors"
              />
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Email Address <span className="text-rose-400">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. priya@nirikshan.gov.in"
                required
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-blue-500 placeholder-slate-600 transition-colors"
              />
            </div>

            {/* Region */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Region <span className="text-rose-400">*</span>
              </label>
              <select
                value={jurisdictionZone}
                onChange={(e) => setJurisdictionZone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
              >
                {REGION_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value} className="bg-slate-900 text-slate-200">
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Role <span className="text-rose-400">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
              >
                <option value="OFFICER" className="bg-slate-900 text-slate-200">Officer</option>
                <option value="SUPERVISOR" className="bg-slate-900 text-slate-200">Supervisor</option>
                <option value="ADMIN" className="bg-slate-900 text-slate-200">Admin</option>
              </select>
            </div>
          </div>

          {/* Temporary Access PIN (Create Mode Only) */}
          {mode === 'create' && (
            <div className="p-4 rounded-xl bg-[#0E1522] border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-200">
                  Temporary Access PIN <span className="text-rose-400">*</span>
                </label>
                <button
                  type="button"
                  onClick={generateRandomPin}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium transition-colors"
                >
                  <Shuffle className="w-3 h-3" />
                  <span>Generate</span>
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
                  className="w-full px-3.5 py-2 pr-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-sm font-mono tracking-widest focus:outline-none focus:border-blue-500 placeholder-slate-600 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <p className="text-xs text-slate-400">
                The officer must change this PIN after first login.
              </p>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
            >
              {isSubmitting
                ? mode === 'create'
                  ? 'Registering...'
                  : 'Saving...'
                : mode === 'create'
                ? 'Register Officer'
                : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
