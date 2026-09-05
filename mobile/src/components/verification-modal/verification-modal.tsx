import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  Animated,
  Easing,
  TouchableOpacity,
  Image,
} from 'react-native';
import { styles } from './verification-modal.styles';
import { VerificationModalProps } from './verification-modal.types';

const CHECK_ICON = require('../../assets/check_white.png');

export const VerificationModal = ({
  visible,
  facilityCode = 'MoSJE-NAPDDR-01',
  facilityName = 'Navjyoti Drug De-Addiction & Rehabilitation Centre',
  distanceMeters = 120,
  onProceed,
}: VerificationModalProps) => {
  // Animation state drivers
  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleCircleAnim = useRef(new Animated.Value(0)).current;
  const checkScaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;

  const [isDoneSpinning, setIsDoneSpinning] = useState(false);

  useEffect(() => {
    if (visible) {
      setIsDoneSpinning(false);
      spinAnim.setValue(0);
      scaleCircleAnim.setValue(0);
      checkScaleAnim.setValue(0);
      pulseAnim.setValue(1);
      contentFadeAnim.setValue(0);

      // 1. Google Pay Spin Sequence (Ring spins rapidly for 650ms)
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setIsDoneSpinning(true);

        // 2. Solid Blue Circle Pops in with Spring
        Animated.spring(scaleCircleAnim, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }).start();

        // 3. Crisp Checkmark pops in with energetic bounce
        Animated.sequence([
          Animated.delay(100),
          Animated.spring(checkScaleAnim, {
            toValue: 1,
            friction: 4,
            tension: 50,
            useNativeDriver: true,
          }),
        ]).start();

        // 4. Subtle Outer Pulse Wave (Expanding ring)
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.25,
              duration: 900,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 900,
              easing: Easing.in(Easing.ease),
              useNativeDriver: true,
            }),
          ])
        ).start();

        // 5. Fade in facility verification details
        Animated.timing(contentFadeAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
        }).start();
      });
    }
  }, [visible]);

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          {/* ANIMATED G-PAY SUCCESS CIRCLE */}
          <View style={styles.animationContainer}>
            {/* Expanding Pulse Ring */}
            {isDoneSpinning && (
              <Animated.View
                style={[
                  styles.pulseRing,
                  {
                    transform: [{ scale: pulseAnim }],
                    opacity: pulseAnim.interpolate({
                      inputRange: [1, 1.25],
                      outputRange: [0.6, 0],
                    }),
                  },
                ]}
              />
            )}

            {/* Spinning Ring (Initial phase) */}
            {!isDoneSpinning ? (
              <Animated.View
                style={[
                  styles.spinnerRing,
                  { transform: [{ rotate: spinInterpolate }] },
                ]}
              />
            ) : null}

            {/* Solid Verified Circle with Checkmark */}
            {isDoneSpinning ? (
              <Animated.View
                style={[
                  styles.circle,
                  { transform: [{ scale: scaleCircleAnim }] },
                ]}
              >
                <Animated.Image
                  source={CHECK_ICON}
                  style={[
                    styles.checkIcon,
                    { transform: [{ scale: checkScaleAnim }] },
                  ]}
                />
              </Animated.View>
            ) : null}
          </View>

          {/* VERIFIED HEADERS */}
          <Text style={styles.title}>PRESENCE VERIFIED</Text>
          <Text style={styles.subtitle}>
            Physical QR Code & GPS Geofence Authenticated
          </Text>

          {/* FACILITY DETAILS BOX */}
          <Animated.View
            style={[styles.detailsContainer, { opacity: contentFadeAnim }]}
          >
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Premises Code:</Text>
              <Text style={styles.detailValue}>{facilityCode}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Facility:</Text>
              <Text style={styles.detailValue}>{facilityName}</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>GPS Proximity:</Text>
              <Text style={styles.detailValueVerified}>
                {distanceMeters}m (Inside Zone)
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Tamper Check:</Text>
              <Text style={styles.detailValueVerified}>Passed (Zero Spoof)</Text>
            </View>
          </Animated.View>

          {/* PROCEED BUTTON */}
          <TouchableOpacity
            style={styles.proceedButton}
            onPress={onProceed}
            activeOpacity={0.85}
          >
            <Text style={styles.proceedButtonText}>
              START INSPECTION CHECKLIST
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default VerificationModal;
