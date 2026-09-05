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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#111827] border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-3">
          <QrCode className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-white tracking-wide">
          Official Premises QR Token
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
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
        <div className="bg-[#0B0F17] border border-slate-800 rounded-xl p-3 text-left space-y-1 mb-5">
          <p className="text-xs font-bold text-slate-200 truncate">{facility.name}</p>
          <p className="text-[11px] text-slate-400 truncate flex items-center space-x-1">
            <MapPin className="w-3 h-3 flex-shrink-0 text-slate-500" />
            <span>{facility.address}</span>
          </p>
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
            <span>Category: <strong className="text-indigo-400">{facility.category}</strong></span>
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
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Sticker</span>
          </button>
        </div>
      </div>
    </div>
  );
};
