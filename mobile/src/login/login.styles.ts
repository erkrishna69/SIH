import { StyleSheet, Platform } from 'react-native';

// Exact Design System Tokens from UI Plan
export const COLOR_PRIMARY = '#0F172A'; // Primary Text (#0F172A)
export const COLOR_ACTION = '#1D4ED8';  // Primary Action (#1D4ED8)
export const COLOR_BORDER = '#E5E7EB';  // Field & Divider Borders (#E5E7EB)
export const COLOR_BORDER_ACTIVE = '#1D4ED8';
export const COLOR_MUTED = '#64748B';   // Subtitle & Secondary Text
export const COLOR_PLACEHOLDER = '#94A3B8';
export const COLOR_SURFACE = '#FFFFFF';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLOR_SURFACE,
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  container: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    backgroundColor: COLOR_SURFACE,
  },

  // 1. BRAND HEADER WITH OFFICIAL LOGO
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  brandLogo: {
    width: 170,
    height: 130,
    resizeMode: 'contain',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLOR_MUTED,
    marginTop: 4,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // 2. ENTERPRISE ERROR PRESENTATION CARD
  errorCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
  },
  errorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  errorTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  errorDismiss: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
    paddingHorizontal: 4,
  },
  errorMessage: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
    lineHeight: 18,
    marginBottom: 4,
  },
  errorSubtext: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    letterSpacing: 0.1,
  },

  // 3. GOOGLE SIGN IN BUTTON
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderWidth: 1.5,
    borderColor: COLOR_ACTION,
    borderRadius: 10,
    backgroundColor: COLOR_SURFACE,
    paddingHorizontal: 16,
    position: 'relative',
    marginBottom: 6,
  },
  googleIconContainer: {
    position: 'absolute',
    left: 18,
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  googleButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLOR_PRIMARY,
    textAlign: 'center',
    letterSpacing: 0.2,
  },

  // 4. DIVIDER (OR)
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLOR_BORDER,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLOR_PLACEHOLDER,
    paddingHorizontal: 16,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // 5. INPUT FORMS (OFFICER ID & PASSWORD / PIN)
  formGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLOR_PRIMARY,
    marginBottom: 8,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1.5,
    borderColor: COLOR_BORDER,
    borderRadius: 10,
    backgroundColor: COLOR_SURFACE,
    paddingHorizontal: 14,
  },
  inputWrapperFocused: {
    borderColor: COLOR_BORDER_ACTIVE,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLOR_PRIMARY,
    fontWeight: '500',
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
  },
  eyeButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eyeIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    tintColor: COLOR_MUTED,
  },

  // 6. PRIMARY BUTTON (LOGIN TO DUTY)
  primaryButton: {
    height: 52,
    backgroundColor: COLOR_ACTION,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLOR_SURFACE,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
