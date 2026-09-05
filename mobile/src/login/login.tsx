import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { styles, COLOR_SURFACE, COLOR_PLACEHOLDER } from './login.styles';
import { loginWithCredentials, loginWithGoogle } from '../services/auth';
import { OfficerProfile } from '../types/auth.types';
import { API_CONFIG } from '../config/api.config';

// Official Brand Assets
const LOGO_IMAGE = require('../assets/logo.png');
const GOOGLE_ICON = require('../assets/google_g.png');
const EYE_ICON = require('../assets/eye.png');
const EYE_OFF_ICON = require('../assets/eye_off.png');

export interface LoginScreenProps {
  onLoginSuccess?: (officer: OfficerProfile) => void;
}

interface ErrorDetails {
  title: string;
  message: string;
  subtext: string;
}

export const LoginScreen = ({ onLoginSuccess }: LoginScreenProps) => {
  const [officerId, setOfficerId] = useState<string>('INSP-2026-089');
  const [pin, setPin] = useState<string>('123456');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorDetails, setErrorDetails] = useState<ErrorDetails | null>(null);
  const [focusedField, setFocusedField] = useState<'officerId' | 'pin' | null>(null);

  // Initialize Native Google Play Services Sign-In on mount
  useEffect(() => {
    try {
      GoogleSignin.configure({
        webClientId: API_CONFIG.GOOGLE_WEB_CLIENT_ID,
        offlineAccess: true,
      });
    } catch (e) {
      console.warn('GoogleSignin configure error:', e);
    }
  }, []);

  const handleCredentialLogin = async () => {
    setErrorDetails(null);
    setIsLoading(true);

    try {
      const result = await loginWithCredentials({ officerId, pin });

      if (result.success && result.officer) {
        if (onLoginSuccess) {
          onLoginSuccess(result.officer);
        }
      } else {
        setErrorDetails({
          title: 'ACCESS DENIED',
          message: result.error || 'Invalid Officer ID or Security PIN.',
          subtext: 'Please verify your credentials and try again.',
        });
      }
    } catch (err) {
      setErrorDetails({
        title: 'CONNECTION ERROR',
        message: 'Unable to connect to NIRIKSHAN authentication service.',
        subtext: 'Please check your network connection and retry.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Pure Native Android Google Sign-In (Floating bottom sheet over app)
  const handleGoogleButtonPress = async () => {
    setErrorDetails(null);
    setIsLoading(true);

    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const response = await GoogleSignin.signIn();

      const user = (response as any).data?.user || (response as any).user;
      const idToken = (response as any).data?.idToken || (response as any).idToken;
      const email = user?.email;

      if (!email) {
        setErrorDetails({
          title: 'ACCESS DENIED',
          message: 'The selected Google account is not authorized to access the NIRIKSHAN Officer Portal.',
          subtext: 'Please sign in with an authorized account.',
        });
        setIsLoading(false);
        return;
      }

      // Verify against Fastify Backend & MongoDB Atlas Whitelist
      const authResult = await loginWithGoogle(email, idToken);

      if (authResult.success && authResult.officer) {
        if (onLoginSuccess) {
          onLoginSuccess(authResult.officer);
        }
      } else {
        setErrorDetails({
          title: 'ACCESS DENIED',
          message: 'The selected Google account is not authorized to access the NIRIKSHAN Officer Portal.',
          subtext: 'Please sign in with an authorized account.',
        });
      }
    } catch (err: any) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED) {
        // User dismissed the floating bottom sheet dialog
      } else if (err.code === statusCodes.IN_PROGRESS) {
        // In progress
      } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        setErrorDetails({
          title: 'SERVICE UNAVAILABLE',
          message: 'Google Play Services is not available or outdated.',
          subtext: 'Please update Google Play Services to proceed.',
        });
      } else {
        setErrorDetails({
          title: 'ACCESS DENIED',
          message: 'The selected Google account is not authorized to access the NIRIKSHAN Officer Portal.',
          subtext: 'Please sign in with an authorized account.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            {/* 1. BRAND LOGO & SUBTITLE */}
            <View style={styles.headerContainer}>
              <Image source={LOGO_IMAGE} style={styles.brandLogo} />
              <Text style={styles.subtitle}>Field Officer Portal</Text>
            </View>

            {/* 2. STRUCTURED ENTERPRISE ERROR PRESENTATION */}
            {errorDetails ? (
              <View style={styles.errorCard}>
                <View style={styles.errorHeaderRow}>
                  <Text style={styles.errorTitle}>{errorDetails.title}</Text>
                  <TouchableOpacity
                    onPress={() => setErrorDetails(null)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.errorDismiss}>X</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.errorMessage}>{errorDetails.message}</Text>
                <Text style={styles.errorSubtext}>{errorDetails.subtext}</Text>
              </View>
            ) : null}

            {/* 3. REAL IN-APP NATIVE GOOGLE SIGN IN (Native floating dialog) */}
            <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogleButtonPress}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              <View style={styles.googleIconContainer}>
                <Image source={GOOGLE_ICON} style={styles.googleIcon} />
              </View>
              <Text style={styles.googleButtonText}>Sign in with Google</Text>
            </TouchableOpacity>

            {/* 4. DIVIDER (OR) */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* 5. OFFICER ID INPUT */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>OFFICER ID</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'officerId' && styles.inputWrapperFocused,
                ]}
              >
                <TextInput
                  style={styles.input}
                  placeholder="e.g. INSP-2026-042"
                  placeholderTextColor={COLOR_PLACEHOLDER}
                  value={officerId}
                  onChangeText={(text: string) => {
                    setOfficerId(text);
                    if (errorDetails) setErrorDetails(null);
                  }}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  onFocus={() => setFocusedField('officerId')}
                  onBlur={() => setFocusedField(null)}
                  editable={!isLoading}
                />
              </View>
            </View>

            {/* 6. PASSWORD / PIN INPUT */}
            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>PASSWORD / PIN</Text>
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'pin' && styles.inputWrapperFocused,
                ]}
              >
                <TextInput
                  style={styles.input}
                  placeholder="Enter 6-digit PIN"
                  placeholderTextColor={COLOR_PLACEHOLDER}
                  value={pin}
                  onChangeText={(text: string) => {
                    setPin(text);
                    if (errorDetails) setErrorDetails(null);
                  }}
                  secureTextEntry={!showPin}
                  keyboardType="numeric"
                  maxLength={12}
                  onFocus={() => setFocusedField('pin')}
                  onBlur={() => setFocusedField(null)}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPin(!showPin)}
                  activeOpacity={0.7}
                >
                  <Image
                    source={showPin ? EYE_OFF_ICON : EYE_ICON}
                    style={styles.eyeIcon}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* 7. LOGIN BUTTON */}
            <TouchableOpacity
              style={[styles.primaryButton, isLoading && styles.primaryButtonDisabled]}
              onPress={handleCredentialLogin}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                  <ActivityIndicator size="small" color={COLOR_SURFACE} style={{ marginRight: 8 }} />
                  <Text style={styles.primaryButtonText}>Signing in...</Text>
                </View>
              ) : (
                <Text style={styles.primaryButtonText}>LOGIN TO DUTY</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;
