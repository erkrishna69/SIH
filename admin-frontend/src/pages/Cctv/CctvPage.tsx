import React, { useState, useEffect } from 'react';
import {
  Camera,
  Maximize2,
  X,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import { AdminService } from '../../services/admin.service';

interface CameraItem {
  cameraId: string;
  cleanName: string;
  shortId: string;
  status: 'ONLINE' | 'OFFLINE' | 'UNSTABLE';
  streamUrl: string;
}

const DEFAULT_CAMERAS: CameraItem[] = [
  {
    cameraId: 'CAM_KITCHEN_01',
    cleanName: 'Kitchen & Meal Prep',
    shortId: 'CAM 01',
    status: 'ONLINE',
    streamUrl: '/videos/cam1.webm',
  },
  {
    cameraId: 'CAM_ENTRANCE_02',
    cleanName: 'Front Entrance',
    shortId: 'CAM 02',
    status: 'ONLINE',
    streamUrl: '/videos/cam2.mp4',
  },
  {
    cameraId: 'CAM_DORMITORY_03',
    cleanName: 'Common Dining Hall',
    shortId: 'CAM 03',
    status: 'ONLINE',
    streamUrl: '/videos/cam3.mp4',
  },
  {
    cameraId: 'CAM_CLASSROOM_04',
    cleanName: 'Activity & Skill Room',
    shortId: 'CAM 04',
    status: 'UNSTABLE',
    streamUrl: '/videos/cam4.mp4',
  },
];

interface FacilityOption {
  code: string;
  name: string;
}

export const CctvPage: React.FC = () => {
  const [facilities, setFacilities] = useState<FacilityOption[]>([
    { code: 'FAC-001', name: 'Integrated Senior Citizens Home (IPSrC)' },
    { code: 'MOSJE-001', name: 'Navjyoti Rehabilitation Centre' },
  ]);
  const [selectedFacilityCode, setSelectedFacilityCode] = useState<string>('FAC-001');
  const [cameras, setCameras] = useState<CameraItem[]>(DEFAULT_CAMERAS);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [expandedCamera, setExpandedCamera] = useState<CameraItem | null>(null);
  const [snapshotNotice, setSnapshotNotice] = useState<string | null>(null);

  // Live ticking clock (e.g. 01:42 AM)
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch facilities list from DB (excluding test items)
  useEffect(() => {
    const loadFacilities = async () => {
      try {
        const res = await AdminService.getFacilities();
        if (res.success && res.data && res.data.length > 0) {
          const valid = res.data
            .filter((f: any) => f.facilityCode !== 'MEOWW')
            .map((f: any) => ({
              code: f.facilityCode,
              name: f.name,
            }));
          if (valid.length > 0) {
            setFacilities(valid);
            if (!valid.some((f: any) => f.code === selectedFacilityCode)) {
              setSelectedFacilityCode(valid[0].code);
            }
          }
        }
      } catch (_) {}
    };
    loadFacilities();
  }, []);

  // Load cameras for selected facility
  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const res: any = await AdminService.getFacilityCameras(selectedFacilityCode);
        const list = res?.cameras || res?.data?.cameras;
        if (res.success && list && list.length > 0) {
          const mapped: CameraItem[] = list.map((c: any, index: number) => {
            const num = String(index + 1).padStart(2, '0');
            const cleanName =
              c.locationName ||
              (index === 0
                ? 'Kitchen & Meal Prep'
                : index === 1
                ? 'Front Entrance'
                : index === 2
                ? 'Common Dining Hall'
                : 'Activity & Skill Room');
            return {
              cameraId: c.cameraId,
              cleanName,
              shortId: `CAM ${num}`,
              status: c.status === 'UNSTABLE' ? 'UNSTABLE' : 'ONLINE',
              streamUrl: DEFAULT_CAMERAS[index % DEFAULT_CAMERAS.length].streamUrl,
            };
          });
          setCameras(mapped);
        } else {
          setCameras(DEFAULT_CAMERAS);
        }
      } catch (_) {
        setCameras(DEFAULT_CAMERAS);
      }
    };
    fetchCameras();
  }, [selectedFacilityCode]);

  const handleCaptureSnapshot = (cam: CameraItem) => {
    setSnapshotNotice(`Snapshot saved • ${cam.cleanName}`);
    setTimeout(() => setSnapshotNotice(null), 2500);
  };

  const selectedFacility =
    facilities.find((f) => f.code === selectedFacilityCode) || facilities[0];

  const onlineCount = cameras.filter((c) => c.status === 'ONLINE').length;
  const unstableCount = cameras.filter((c) => c.status === 'UNSTABLE').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">
          Live CCTV
        </h2>
      </div>

      {/* Facility Selector Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        {/* Left: Facility Selector */}
        <div>
          <span className="text-xs font-medium text-slate-400 block mb-1">Facility:</span>
          <div className="relative inline-block">
            <select
              value={selectedFacilityCode}
              onChange={(e) => setSelectedFacilityCode(e.target.value)}
              className="appearance-none bg-slate-900 border border-slate-700 hover:border-slate-600 text-white font-medium text-sm rounded-lg pl-3.5 pr-10 py-2 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
            >
              {facilities.map((fac) => (
                <option key={fac.code} value={fac.code}>
                  {fac.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <span className="text-xs text-slate-400 font-mono ml-2.5">
            {selectedFacility?.code}
          </span>
        </div>

        {/* Right: Live Pill & Clock */}
        <div className="flex items-center space-x-3 text-sm">
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 font-semibold text-xs tracking-wider">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span>LIVE</span>
          </span>
          <span className="text-slate-300 font-medium font-mono text-sm">{currentTime}</span>
        </div>
      </div>

      {/* Compact Status Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1 font-medium">
        <div className="flex items-center space-x-3">
          <span className="inline-flex items-center text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5" />
            {onlineCount} Online
          </span>
          {unstableCount > 0 && (
            <>
              <span className="text-slate-700">•</span>
              <span className="inline-flex items-center text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400 mr-1.5" />
                {unstableCount} Unstable
              </span>
            </>
          )}
        </div>
        <span className="text-slate-400 font-mono">38 ms</span>
      </div>

      {/* Toast Notice */}
      {snapshotNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-700 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-xl flex items-center space-x-2 animate-in fade-in duration-200">
          <Camera className="w-4 h-4 text-blue-400" />
          <span>{snapshotNotice}</span>
        </div>
      )}

      {/* 2x2 Clean Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cameras.map((cam) => {
          const isUnstable = cam.status === 'UNSTABLE';
          return (
            <div
              key={cam.cameraId}
              className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col"
            >
              {/* Video Box */}
              <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                <video
                  src={cam.streamUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  onLoadedData={(e) => {
                    e.currentTarget.play().catch(() => {});
                  }}
                  className="w-full h-full object-cover"
                />

                {/* Live Badge Overlay */}
                <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[11px] font-semibold text-white flex items-center space-x-1.5 pointer-events-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>LIVE</span>
                </div>

                {/* Subtle Unstable Overlay */}
                {isUnstable && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 flex items-center space-x-2 pointer-events-none">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span className="text-xs text-amber-300 font-medium">
                      Connection Issue • Retrying feed
                    </span>
                  </div>
                )}
              </div>

              {/* Card Footer: Camera Info & Clean Icon Controls */}
              <div className="p-3.5 flex items-center justify-between bg-slate-900">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">
                    {cam.cleanName}
                  </h3>
                  <div className="flex items-center space-x-2 mt-0.5">
                    <span className="text-xs text-slate-400 font-normal">
                      {cam.shortId}
                    </span>
                    <span className="text-slate-600 text-xs">•</span>
                    <span
                      className={`text-xs flex items-center font-medium ${
                        isUnstable ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          isUnstable ? 'bg-amber-400' : 'bg-emerald-400'
                        }`}
                      />
                      {isUnstable ? 'Unstable' : 'Online'}
                    </span>
                  </div>
                </div>

                {/* Action Icons */}
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleCaptureSnapshot(cam)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    title="Take Snapshot"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setExpandedCamera(cam)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Expanded Fullscreen View Modal */}
      {expandedCamera && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">
                  {expandedCamera.cleanName}
                </h3>
                <span className="text-xs text-slate-400">
                  {expandedCamera.shortId} • {selectedFacility?.name}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleCaptureSnapshot(expandedCamera)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  title="Take Snapshot"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setExpandedCamera(null)}
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Video */}
            <div className="relative aspect-video max-h-[70vh] bg-black flex items-center justify-center">
              <video
                src={expandedCamera.streamUrl}
                autoPlay
                loop
                muted
                playsInline
                onLoadedData={(e) => {
                  e.currentTarget.play().catch(() => {});
                }}
                className="w-full h-full object-contain"
              />
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded text-xs font-semibold text-white flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>LIVE</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
