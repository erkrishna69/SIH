import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from 'react-native';

const LOGO_IMAGE = require('../../assets/logo.png');

interface SecuringSessionScreenProps {
  onTransitionComplete: () => void;
}

export const SecuringSessionScreen: React.FC<SecuringSessionScreenProps> = ({
  onTransitionComplete,
}) => {
  // Animation values
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.96)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const ringRotation = useRef(new Animated.Value(0)).current;
  const barProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Continuous Rotation for thin circular blue progress ring
    const ringLoop = Animated.loop(
      Animated.timing(ringRotation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    ringLoop.start();

    // 2. Subtle horizontal indicator sliding animation
    const barLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(barProgress, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(barProgress, {
          toValue: 0,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    barLoop.start();

    // 3. Logo entrance (150ms delay, 200ms duration, 0.96 -> 1.0)
    Animated.sequence([
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // 4. Text entrance (350ms delay, 200ms duration)
    Animated.sequence([
      Animated.delay(350),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 200,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    // 5. Total snappy transition: 700ms, then 200ms fade-out
    const timer = setTimeout(() => {
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        onTransitionComplete();
      });
    }, 700);

    return () => {
      clearTimeout(timer);
      ringLoop.stop();
      barLoop.stop();
    };
  }, []);

  const spin = ringRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const barTranslate = barProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-20, 20],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
        <View style={styles.content}>
          {/* Logo with Thin Circular Blue Progress Ring */}
          <View style={styles.logoRingWrapper}>
            <Animated.View
              style={[
                styles.thinProgressRing,
                { transform: [{ rotate: spin }] },
              ]}
            />
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: logoOpacity,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <Image source={LOGO_IMAGE} style={styles.logoImage} resizeMode="contain" />
            </Animated.View>
          </View>

          {/* Branding Title */}
          <Animated.View style={{ opacity: logoOpacity }}>
            <Text style={styles.brandTitle}>NIRIKSHAN</Text>
          </Animated.View>

          {/* Minimal Status Typography */}
          <Animated.View style={[styles.textWrapper, { opacity: textOpacity }]}>
            <Text style={styles.primaryText}>Securing your session</Text>
            <Text style={styles.secondaryText}>Preparing your workspace</Text>
          </Animated.View>

          {/* Subtle Horizontal Loader */}
          <Animated.View style={[styles.loaderTrack, { opacity: textOpacity }]}>
            <Animated.View
              style={[
                styles.loaderThumb,
                { transform: [{ translateX: barTranslate }] },
              ]}
            />
          </Animated.View>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoRingWrapper: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  thinProgressRing: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderTopColor: '#1D4ED8',
    borderRightColor: '#2563EB',
  },
  logoContainer: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 56,
    height: 56,
  },
  brandTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 2,
    marginBottom: 32,
  },
  textWrapper: {
    alignItems: 'center',
    marginBottom: 28,
  },
  primaryText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  secondaryText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#64748B',
  },
  loaderTrack: {
    width: 52,
    height: 3,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderThumb: {
    width: 20,
    height: 3,
    backgroundColor: '#1D4ED8',
    borderRadius: 2,
  },
});

export default SecuringSessionScreen;
