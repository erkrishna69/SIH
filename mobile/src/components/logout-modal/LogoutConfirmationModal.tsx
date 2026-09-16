import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Dimensions,
  Image,
} from 'react-native';
import { AppIcon } from '../ui/AppIcon';

interface LogoutConfirmationModalProps {
  visible: boolean;
  officerName?: string;
  officerId?: string;
  officerAvatar?: string | null;
  onConfirmLogout: () => void;
  onCancel: () => void;
}

const SECURITY_STEPS = [
  'Encrypting local audit logs...',
  'Revoking gateway access tokens (AES-256)...',
  'Terminating secure officer session...',
  'Session terminated securely.',
];

export const LogoutConfirmationModal: React.FC<LogoutConfirmationModalProps> = ({
  visible,
  officerName = 'Priya Patel',
  officerId = 'INSP-2026-089',
  officerAvatar,
  onConfirmLogout,
  onCancel,
}) => {
  const [isSecuring, setIsSecuring] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const spinValue = useRef(new Animated.Value(0)).current;
  const progressValue = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible) {
      setIsSecuring(false);
      setStepIndex(0);
      spinValue.setValue(0);
      progressValue.setValue(0);
      pulseValue.setValue(1);
    }
  }, [visible]);

  const handleStartSecuring = () => {
    setIsSecuring(true);

    // 1. Continuous Rotation for Security Ring
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // 2. Pulse Animation for Central Shield
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1.08,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // 3. Progress Bar Fill
    Animated.timing(progressValue, {
      toValue: 1,
      duration: 1600,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();

    // 4. Stepped Status Updates
    setTimeout(() => setStepIndex(1), 500);
    setTimeout(() => setStepIndex(2), 1000);
    setTimeout(() => setStepIndex(3), 1400);

    // 5. Final Logout Execution
    setTimeout(() => {
      onConfirmLogout();
    }, 1650);
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={() => {
        if (!isSecuring) onCancel();
      }}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          {!isSecuring ? (
            /* --- STATE 1: CONFIRMATION PROMPT --- */
            <View style={styles.contentContainer}>
              <View style={styles.iconCircleWarning}>
                <AppIcon name="lock" size={26} color="#DC2626" />
              </View>

              <Text style={styles.title}>Confirm Sign Out</Text>
              <Text style={styles.subtitle}>
                Are you sure you want to end your inspection duty session?
              </Text>

              <View style={styles.officerBox}>
                <View style={styles.officerAvatarMini}>
                  {officerAvatar ? (
                    <Image
                      source={{ uri: officerAvatar }}
                      style={styles.officerAvatarImage}
                    />
                  ) : (
                    <AppIcon name="person" size={14} color="#1D4ED8" />
                  )}
                </View>
                <View style={styles.officerInfo}>
                  <Text style={styles.officerName}>{officerName}</Text>
                  <Text style={styles.officerId}>ID: {officerId}</Text>
                </View>
              </View>

              <Text style={styles.securityNotice}>
                All verified on-site telemetry and audit records have been synchronized with the national gateway.
              </Text>

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={onCancel}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Stay on Duty</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.confirmButton}
                  onPress={handleStartSecuring}
                  activeOpacity={0.85}
                >
                  <AppIcon name="logout" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.confirmButtonText}>End Duty</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* --- STATE 2: SECURING & LOGGING OUT ANIMATION --- */
            <View style={styles.securingContainer}>
              {/* Animated Spinner & Shield Container */}
              <View style={styles.animationWrapper}>
                <Animated.View
                  style={[
                    styles.spinningRing,
                    { transform: [{ rotate: spin }] },
                  ]}
                />
                <Animated.View
                  style={[
                    styles.centralShieldCircle,
                    { transform: [{ scale: pulseValue }] },
                  ]}
                >
                  <AppIcon name="shield" size={28} color="#1D4ED8" />
                </Animated.View>
              </View>

              <Text style={styles.securingTitle}>Securing & Logging Out</Text>
              <Text style={styles.securingStepText}>
                {SECURITY_STEPS[stepIndex]}
              </Text>

              {/* Progress Bar */}
              <View style={styles.progressBarTrack}>
                <Animated.View
                  style={[styles.progressBarFill, { width: progressWidth }]}
                />
              </View>

              <View style={styles.securityTag}>
                <View style={styles.securityDot} />
                <Text style={styles.securityTagText}>
                  NIRIKSHAN ANTI-FRAUD GATEWAY • ENCRYPTED
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  contentContainer: {
    width: '100%',
    alignItems: 'center',
  },
  iconCircleWarning: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  officerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    width: '100%',
    marginBottom: 14,
  },
  officerAvatarMini: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    overflow: 'hidden',
  },
  officerAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    resizeMode: 'cover',
  },
  officerInfo: {
    flex: 1,
  },
  officerName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  officerId: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 1,
  },
  securityNotice: {
    fontSize: 11.5,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 22,
    paddingHorizontal: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#475569',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmButtonText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  /* SECURING ANIMATION STYLES */
  securingContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 12,
  },
  animationWrapper: {
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  spinningRing: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3,
    borderColor: '#DBEAFE',
    borderTopColor: '#1D4ED8',
    borderRightColor: '#2563EB',
  },
  centralShieldCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  securingStepText: {
    fontSize: 13,
    color: '#1D4ED8',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 22,
    minHeight: 20,
  },
  progressBarTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1D4ED8',
    borderRadius: 3,
  },
  securityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  securityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
    marginRight: 7,
  },
  securityTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
});

export default LogoutConfirmationModal;
