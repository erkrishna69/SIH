import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { AppIcon } from '../ui/AppIcon';
import {
  getFacilityCameras,
  createCctvSession,
  registerCctvEvidence,
  CctvCameraItem,
} from '../../services/inspection.service';

interface CctvSurveillanceModalProps {
  visible: boolean;
  onClose: () => void;
  facilityId: string;
  facilityName: string;
  inspectionId?: string;
  isPresenceVerified?: boolean;
}

export const CctvSurveillanceModal: React.FC<CctvSurveillanceModalProps> = ({
  visible,
  onClose,
  facilityId,
  facilityName,
  inspectionId,
  isPresenceVerified = false,
}) => {
  const [cameras, setCameras] = useState<CctvCameraItem[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<CctvCameraItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [streamLoading, setStreamLoading] = useState<boolean>(false);
  const [activeStreamUrl, setActiveStreamUrl] = useState<string | null>(null);
  const [presenceLocked, setPresenceLocked] = useState<boolean>(!isPresenceVerified);
  const [evidenceHash, setEvidenceHash] = useState<string | null>(null);
  const [capturingEvidence, setCapturingEvidence] = useState<boolean>(false);

  useEffect(() => {
    if (visible && facilityId) {
      loadCameraCatalog();
    }
  }, [visible, facilityId]);

  const loadCameraCatalog = async () => {
    setLoading(true);
    const catalog = await getFacilityCameras(facilityId);
    if (catalog && catalog.cameras.length > 0) {
      setCameras(catalog.cameras);
      const initialCam = catalog.cameras[0];
      setSelectedCamera(initialCam);

      if (isPresenceVerified) {
        loadCameraStream(initialCam.cameraId);
      }
    }
    setLoading(false);
  };

  const loadCameraStream = async (cameraId: string) => {
    setStreamLoading(true);
    setActiveStreamUrl(null);
    setEvidenceHash(null);

    const session = await createCctvSession(cameraId, facilityId, inspectionId);
    if (session.success && session.streamUrl) {
      setActiveStreamUrl(session.streamUrl);
      setPresenceLocked(false);
    } else if (session.error === 'PHYSICAL_VERIFICATION_REQUIRED') {
      setPresenceLocked(true);
    }
    setStreamLoading(false);
  };

  const handleSelectCamera = (cam: CctvCameraItem) => {
    setSelectedCamera(cam);
    if (!presenceLocked) {
      loadCameraStream(cam.cameraId);
    }
  };

  const handleCaptureEvidence = async () => {
    if (!selectedCamera || !inspectionId) return;
    setCapturingEvidence(true);
    const res = await registerCctvEvidence(
      selectedCamera.cameraId,
      facilityId,
      inspectionId,
      selectedCamera.locationName
    );
    if (res.success && res.evidence) {
      setEvidenceHash(res.evidence.sha256Hash);
    }
    setCapturingEvidence(false);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.container}>
        {/* Header Bar */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>LIVE SURVEILLANCE CENTER</Text>
            <Text style={styles.headerSub}>{facilityName}</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <AppIcon name="close" size={24} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loaderCenter}>
            <ActivityIndicator size="large" color="#1D4ED8" />
            <Text style={styles.loadingText}>Connecting to Facility CCTV Gateway...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollBody}>
            {/* Main CCTV Player Container */}
            <View style={styles.playerWrapper}>
              {presenceLocked ? (
                <View style={styles.lockedContainer}>
                  <AppIcon name="lock-closed" size={48} color="#F59E0B" />
                  <Text style={styles.lockedTitle}>HIGH-RESOLUTION STREAM LOCKED</Text>
                  <Text style={styles.lockedDesc}>
                    Anti-Proxy Security Protocol: Full low-latency CCTV video feed unlocks ONLY after physical 150m Geofence & QR verification on site.
                  </Text>
                  <View style={styles.statusBadgeWarning}>
                    <Text style={styles.statusBadgeWarningText}>● UNVERIFIED PHYSICAL PRESENCE</Text>
                  </View>
                </View>
              ) : streamLoading ? (
                <View style={styles.loaderCenter}>
                  <ActivityIndicator size="medium" color="#38BDF8" />
                  <Text style={styles.loadingText}>Establishing Encrypted Stream Session...</Text>
                </View>
              ) : activeStreamUrl ? (
                <View style={styles.videoBox}>
                  <Video
                    source={{ uri: activeStreamUrl }}
                    style={styles.videoPlayer}
                    resizeMode={ResizeMode.CONTAIN}
                    shouldPlay
                    isLooping
                    useNativeControls={false}
                  />
                  {/* Live HUD Overlay */}
                  <View style={styles.liveHudOverlay}>
                    <View style={styles.liveIndicatorDot} />
                    <Text style={styles.liveText}>LIVE HD</Text>
                    <Text style={styles.cameraNameHud}>{selectedCamera?.locationName}</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.loaderCenter}>
                  <Text style={styles.loadingText}>Select a camera angle below</Text>
                </View>
              )}
            </View>

            {/* Evidence SHA-256 Stamp Notification */}
            {evidenceHash && (
              <View style={styles.evidenceBox}>
                <AppIcon name="checkmark-circle" size={20} color="#10B981" />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.evidenceTitle}>EVIDENCE CRYPTOGRAPHICALLY HASHED</Text>
                  <Text style={styles.evidenceHashText} numberOfLines={1}>
                    {evidenceHash}
                  </Text>
                </View>
              </View>
            )}

            {/* Action Bar */}
            {!presenceLocked && (
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={[styles.evidenceBtn, capturingEvidence && { opacity: 0.6 }]}
                  onPress={handleCaptureEvidence}
                  disabled={capturingEvidence}
                >
                  {capturingEvidence ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <AppIcon name="camera" size={18} color="#FFFFFF" />
                      <Text style={styles.evidenceBtnText}>CAPTURE SHA-256 EVIDENCE</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* Camera Switcher Catalog */}
            <Text style={styles.sectionHeader}>FACILITY CAMERAS & HEALTH MONITOR</Text>
            <View style={styles.cameraList}>
              {cameras.map((cam) => {
                const isSelected = selectedCamera?.cameraId === cam.cameraId;
                const isOnline = cam.status === 'ONLINE';
                return (
                  <TouchableOpacity
                    key={cam.cameraId}
                    style={[styles.cameraCard, isSelected && styles.cameraCardActive]}
                    onPress={() => handleSelectCamera(cam)}
                  >
                    <View style={styles.camCardHeader}>
                      <Text style={styles.camLocationName}>{cam.locationName}</Text>
                      <View
                        style={[
                          styles.healthDot,
                          { backgroundColor: isOnline ? '#10B981' : '#F59E0B' },
                        ]}
                      />
                    </View>
                    <View style={styles.camCardFooter}>
                      <Text style={styles.camMetaText}>ID: {cam.cameraId}</Text>
                      <Text
                        style={[
                          styles.camStatusText,
                          { color: isOnline ? '#34D399' : '#FBBF24' },
                        ]}
                      >
                        {cam.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#1E293B',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTitle: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  headerSub: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#334155',
  },
  loaderCenter: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 12,
  },
  scrollBody: {
    padding: 16,
  },
  playerWrapper: {
    height: 230,
    backgroundColor: '#020617',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    justifyContent: 'center',
  },
  videoBox: {
    flex: 1,
    position: 'relative',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  liveHudOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 6,
  },
  liveText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '900',
    marginRight: 8,
  },
  cameraNameHud: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '600',
  },
  lockedContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTitle: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
    letterSpacing: 0.8,
  },
  lockedDesc: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  statusBadgeWarning: {
    marginTop: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  statusBadgeWarningText: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '700',
  },
  actionRow: {
    marginTop: 14,
  },
  evidenceBtn: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  evidenceBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  evidenceBox: {
    marginTop: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  evidenceTitle: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '800',
  },
  evidenceHashText: {
    color: '#A7F3D0',
    fontSize: 10,
    fontFamily: 'monospace',
    marginTop: 2,
  },
  sectionHeader: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: 1,
  },
  cameraList: {
    gap: 10,
    paddingBottom: 30,
  },
  cameraCard: {
    backgroundColor: '#1E293B',
    borderRadius: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cameraCardActive: {
    borderColor: '#38BDF8',
    backgroundColor: '#0F172A',
  },
  camCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  camLocationName: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
  },
  healthDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  camCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  camMetaText: {
    color: '#64748B',
    fontSize: 11,
  },
  camStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
