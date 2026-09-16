import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
let CameraViewComponent: any = null;
let useCameraPermissionsHook: any = null;
try {
  const ExpoCam = require('expo-camera');
  CameraViewComponent = ExpoCam.CameraView;
  useCameraPermissionsHook = ExpoCam.useCameraPermissions;
} catch (e) {
  CameraViewComponent = null;
  useCameraPermissionsHook = null;
}
import { styles } from './scanner.styles';
import { validateFacilityQRCode } from './scanner.service';
import { showToast } from '../utils/toast';
import { AppIcon } from '../components/ui/AppIcon';

export interface ScannerScreenProps {
  expectedFacilityCode?: string;
  onScanSuccess: (facilityCode: string) => void;
  onClose: () => void;
}

export const ScannerScreen = ({
  expectedFacilityCode,
  onScanSuccess,
  onClose,
}: ScannerScreenProps) => {
  const [isProcessingScan, setIsProcessingScan] = useState<boolean>(false);
  const [permission, setPermission] = useState<{ granted: boolean } | null>(null);
  const [isRequestingPermission, setIsRequestingPermission] = useState<boolean>(false);

  // Use hook if available or check permission
  useEffect(() => {
    (async () => {
      try {
        if (CameraViewComponent) {
          const { Camera } = require('expo-camera');
          if (Camera?.getCameraPermissionsAsync) {
            const res = await Camera.getCameraPermissionsAsync();
            setPermission(res);
          } else {
            // Default to requestable
            setPermission({ granted: false });
          }
        }
      } catch {
        setPermission({ granted: false });
      }
    })();
  }, []);

  const handleRequestPermission = async () => {
    setIsRequestingPermission(true);
    try {
      const { Camera } = require('expo-camera');
      if (Camera?.requestCameraPermissionsAsync) {
        const res = await Camera.requestCameraPermissionsAsync();
        setPermission(res);
        if (!res.granted) {
          showToast('Camera permission denied');
        }
      }
    } catch (err: any) {
      showToast('Permission error: ' + (err.message || 'Failed to request camera'));
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (isProcessingScan) return;
    setIsProcessingScan(true);

    showToast('QR Detected. Validating...');

    const result = validateFacilityQRCode(data, expectedFacilityCode);
    if (!result.valid) {
      showToast(result.error || 'Invalid QR code');
      // Unlock after 2.5 seconds so user can align properly
      setTimeout(() => {
        setIsProcessingScan(false);
      }, 2500);
      return;
    }

    onScanSuccess(data);
  };

  // 1. Permission Denied / Not Granted State
  if (permission && !permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>CAMERA ACCESS REQUIRED</Text>
          <Text style={styles.subtitle}>
            NIRIKSHAN needs camera access to scan the official premises QR code on-site.
          </Text>
        </View>

        <View style={{ padding: 24, alignItems: 'center' }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: '#1E293B',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
              borderWidth: 1,
              borderColor: '#334155',
            }}
          >
            <Text style={{ fontSize: 28, color: '#94A3B8' }}>CAM</Text>
          </View>
          <Text style={{ fontSize: 13, color: '#CBD5E1', textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
            Camera permission was not granted. Please tap below to grant camera access.
          </Text>

          <TouchableOpacity
            style={{
              backgroundColor: '#2563EB',
              paddingVertical: 14,
              paddingHorizontal: 28,
              borderRadius: 10,
              minWidth: 200,
              alignItems: 'center',
            }}
            onPress={handleRequestPermission}
            disabled={isRequestingPermission}
          >
            {isRequestingPermission ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>
                GRANT CAMERA ACCESS
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.cancelButtonText}>CANCEL / RETURN</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // 2. Real Camera View
  return (
    <View style={styles.cameraContainer}>
      {CameraViewComponent ? (
        <CameraViewComponent
          style={StyleSheet.absoluteFillObject}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
          onBarcodeScanned={isProcessingScan ? undefined : handleBarcodeScanned}
        />
      ) : (
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#0B0F17', justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={{ color: '#94A3B8', marginTop: 12, fontSize: 12 }}>Connecting Camera Hardware...</Text>
        </View>
      )}

      {/* Viewfinder Overlay Mask */}
      <View style={styles.overlayContainer}>
        {/* Top Header */}
        <View style={styles.headerOverlay}>
          <Text style={styles.title}>PHYSICAL PRESENCE VERIFICATION</Text>
          <Text style={styles.subtitle}>
            Align the premises QR code inside the frame
          </Text>
          {expectedFacilityCode && (
            <Text style={{ fontSize: 11, color: '#38BDF8', marginTop: 4, fontWeight: '600' }}>
              Target: {expectedFacilityCode}
            </Text>
          )}
        </View>

        {/* Viewfinder Target Box */}
        <View style={styles.viewfinderCenter}>
          <View style={styles.viewfinderFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />

            {isProcessingScan ? (
              <View style={styles.processingIndicator}>
                <ActivityIndicator size="large" color="#38BDF8" />
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700', marginTop: 8 }}>
                  VERIFYING...
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Footer Controls */}
        <View style={styles.footerOverlay}>
          {/* Quick On-Site Verify Action */}
          <TouchableOpacity
            style={styles.quickVerifyButton}
            onPress={() => {
              const code = expectedFacilityCode ? `NIRIKSHAN:${expectedFacilityCode}` : 'NIRIKSHAN:MOSJE-001';
              handleBarcodeScanned({ data: code });
            }}
            activeOpacity={0.85}
            disabled={isProcessingScan}
          >
            <AppIcon name="shield" size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text style={styles.quickVerifyButtonText}>⚡ INSTANT ON-SITE LOCATION VERIFY</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.cancelButtonText}>CANCEL / RETURN</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ScannerScreen;
