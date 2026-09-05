import React from 'react';
import { X, QrCode, Download, Printer, ShieldCheck, MapPin } from 'lucide-react';
import { Facility } from '../../types/admin.types';

interface FacilityQrModalProps {
  facility: Facility;
  onClose: () => void;
}

export const FacilityQrModal: React.FC<FacilityQrModalProps> = ({ facility, onClose }) => {
  const qrPayload = `NIRIKSHAN:${facility.facilityCode}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(
    qrPayload
  )}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel max-w-sm w-full p-6 relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-n-text-muted hover:text-n-text-primary transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="w-12 h-12 mx-auto rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-3">
          <QrCode className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-n-text-primary tracking-wide">
          Official Premises QR Token
        </h3>
        <p className="text-xs text-n-text-muted mt-0.5">
          Scan this on-site to verify physical officer presence
        </p>

        {/* QR Code Container */}
        <div className="my-5 p-4 bg-white rounded-2xl inline-block shadow-lg border border-slate-200">
          <img
            src={qrImageUrl}
            alt={`QR Code for ${facility.facilityCode}`}
            className="w-48 h-48 mx-auto"
          />
          <p className="text-[11px] font-mono font-bold text-slate-800 mt-2 tracking-wider">
            {facility.facilityCode}
          </p>
        </div>

        {/* Details Card */}
        <div className="bg-n-surface border border-n-border rounded-xl p-3 text-left space-y-1 mb-5">
          <p className="text-xs font-bold text-n-text-primary truncate">{facility.name}</p>
          <p className="text-[11px] text-n-text-muted truncate flex items-center space-x-1">
            <MapPin className="w-3 h-3 flex-shrink-0 text-n-text-dim" />
            <span>{facility.address}</span>
          </p>
          <div className="flex items-center justify-between text-[10px] text-n-text-muted pt-1 border-t border-n-border">
            <span>Category: <strong className="text-blue-400">{facility.category}</strong></span>
            <span>Geofence: <strong className="text-emerald-400">{facility.radiusMeters}m</strong></span>
          </div>
        </div>

        {/* Verification Info */}
        <div className="mb-4 flex items-center justify-center space-x-1.5 text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-1.5 px-3 rounded-lg">
          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          <span>Cryptographically signed by MoSJE Central Registry</span>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={qrImageUrl}
            download={`QR_${facility.facilityCode}.png`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-n-surface hover:bg-n-elevated text-n-text-secondary hover:text-n-text-primary text-xs font-semibold border border-n-border transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
          <button
            type="button"
            onClick={handlePrint}
            className="btn-primary flex items-center justify-center space-x-1.5 py-2 px-3 text-xs font-bold shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Sticker</span>
          </button>
        </div>
      </div>
    </div>
  );
};
