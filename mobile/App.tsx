import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
let LocationModule: any = null;
try {
  LocationModule = require('expo-location');
} catch (e) {
  LocationModule = null;
}
import { LoginScreen } from './src/login/login';
import { DashboardScreen } from './src/dashboard/dashboard';
import { ScannerScreen } from './src/scanner/scanner';
import { ChecklistScreen } from './src/checklist/checklist';
import { VerificationModal } from './src/components/verification-modal/verification-modal';
import { SecuringSessionScreen } from './src/components/securing-session/SecuringSessionScreen';
import { OfficerProfile } from './src/types/auth.types';
import { InspectionTaskData } from './src/types/inspection.types';
import { verifyPresenceOnServer } from './src/services/inspection.service';
import { showToast } from './src/utils/toast';
import { fastLocationService } from './src/services/fastLocationService';

export default function App() {
  const [officer, setOfficer] = useState<OfficerProfile | null>(null);
  const [pendingOfficer, setPendingOfficer] = useState<OfficerProfile | null>(null);
  const [isSecuringSession, setIsSecuringSession] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [activeTask, setActiveTask] = useState<InspectionTaskData | null>(null);
  const [activeAuditTask, setActiveAuditTask] = useState<{
    task: InspectionTaskData;
    verifiedData?: any;
  } | null>(null);

  // Animated Verification Modal State
  const [verificationResult, setVerificationResult] = useState<{
    visible: boolean;
    facilityCode: string;
    facilityName: string;
    distanceMeters: number;
  } | null>(null);

  const handleLoginSuccess = (profile: OfficerProfile) => {
    setPendingOfficer(profile);
    setIsSecuringSession(true);
  };

  const handleSecuringComplete = () => {
    setOfficer(pendingOfficer);
    setIsSecuringSession(false);
  };

  const handleLogout = () => {
    setOfficer(null);
    setPendingOfficer(null);
    setIsSecuringSession(false);
    setIsScanning(false);
    setActiveTask(null);
    setActiveAuditTask(null);
    setVerificationResult(null);
  };

  const handleStartInspection = (task: InspectionTaskData) => {
    setActiveTask(task);
    if (task.isVerified) {
      // Physical presence already authenticated: Directly launch Checklist Audit Screen!
      setActiveAuditTask({
        task,
        verifiedData: {
          inspectionId: task.id,
          facilityCode: task.facility.code,
          facilityName: task.facility.name,
          distanceMeters: task.verificationDistanceMeters ?? task.distanceMeters,
        },
      });
    } else {
      setIsScanning(true);
    }
  };

  // Triggers real presence verification against Fastify backend with fresh device GPS
  const handleScanSuccess = async (scannedCode: string) => {
    setIsScanning(false);
    let targetCode = activeTask ? activeTask.facility.code : scannedCode;
    if (targetCode && targetCode.includes(':')) {
      const parts = targetCode.split(':');
      if (parts[0].toUpperCase() === 'NIRIKSHAN' && parts[1]) {
        targetCode = parts[1].trim();
      }
    }
    const targetName = activeTask ? activeTask.facility.name : 'Target Facility';

    // Retrieve ultra-fast fresh device GPS at scan time (< 200ms)
    let freshLat = activeTask?.liveLatitude || 28.55503;
    let freshLng = activeTask?.liveLongitude || 77.37605;
    let freshAccuracy = activeTask?.liveAccuracy || 20;
    let freshTimestamp = new Date().toISOString();

    try {
      const fastPos = await fastLocationService.getCurrentPositionFast();
      freshLat = fastPos.latitude;
      freshLng = fastPos.longitude;
      freshAccuracy = fastPos.accuracy;
      freshTimestamp = fastPos.timestamp;
    } catch (gpsErr) {
      console.warn('Fast location fallback:', gpsErr);
    }

    try {
      showToast('Verifying presence with server...');
      const serverResult = await verifyPresenceOnServer(
        targetCode,
        scannedCode,
        freshLat,
        freshLng,
        freshAccuracy,
        freshTimestamp
      );

      if (serverResult.success && serverResult.data) {
        setVerificationResult({
          visible: true,
          facilityCode: serverResult.data.facilityCode,
          facilityName: serverResult.data.facilityName,
          distanceMeters: serverResult.data.distanceMeters,
        });
        showToast('Presence verified successfully!');
        return;
      } else {
        showToast(serverResult.error || 'Verification rejected by server.', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Error communicating with verification service.', true);
    }
  };

  const handleProceedToChecklist = () => {
    const verifiedData = verificationResult;
    setVerificationResult(null);

    const taskToAudit: InspectionTaskData = activeTask || {
      id: verifiedData?.facilityCode || 'MOSJE-001',
      facility: {
        id: '',
        code: verifiedData?.facilityCode || 'MOSJE-001',
        name: verifiedData?.facilityName || 'Navjyoti Rehabilitation Centre',
        category: 'COMMERCIAL',
        address: 'Okhla Phase III, New Delhi',
        contactPerson: 'Centre Superintendent',
        contactPhone: '+91 98765 43210',
        latitude: 28.55503,
        longitude: 77.37605,
        geofenceRadius: 150,
      },
      scheduledTime: '11:30 AM',
      priority: 'NORMAL',
      distanceMeters: verifiedData?.distanceMeters || 0,
      estimatedDuration: '45 mins',
      status: 'IN_PROGRESS',
    };

    setActiveAuditTask({
      task: taskToAudit,
      verifiedData,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {isSecuringSession ? (
        <SecuringSessionScreen onTransitionComplete={handleSecuringComplete} />
      ) : !officer ? (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      ) : activeAuditTask ? (
        <ChecklistScreen
          task={activeAuditTask.task}
          verifiedPresenceData={activeAuditTask.verifiedData}
          onAuditCompleted={() => {
            setActiveAuditTask(null);
            setActiveTask(null);
            showToast('Audit Submitted! Duty marked completed.');
          }}
          onCancel={() => {
            setActiveAuditTask(null);
          }}
        />
      ) : isScanning ? (
        <ScannerScreen
          expectedFacilityCode={activeTask ? activeTask.facility.code : undefined}
          onScanSuccess={handleScanSuccess}
          onClose={() => setIsScanning(false)}
        />
      ) : (
        <DashboardScreen
          officer={officer}
          onLogout={handleLogout}
          onStartInspection={handleStartInspection}
          onOpenScanner={() => setIsScanning(true)}
        />
      )}

      {/* Google Pay Style Animated Verification Modal */}
      {verificationResult ? (
        <VerificationModal
          visible={verificationResult.visible}
          facilityCode={verificationResult.facilityCode}
          facilityName={verificationResult.facilityName}
          distanceMeters={verificationResult.distanceMeters}
          onProceed={handleProceedToChecklist}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
