import { StyleSheet } from 'react-native';

const COLOR_PRIMARY = '#0F172A';
const COLOR_ACTION = '#1D4ED8';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E5E7EB';
const COLOR_SURFACE = '#FFFFFF';

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLOR_SURFACE,
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },

  // GOOGLE PAY STYLE ANIMATED CIRCLE CONTAINER
  animationContainer: {
    width: 110,
    height: 110,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 106,
    height: 106,
    borderRadius: 53,
    backgroundColor: 'rgba(29, 78, 216, 0.15)',
  },
  spinnerRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: 'transparent',
    borderTopColor: COLOR_ACTION,
    borderRightColor: COLOR_ACTION,
  },
  circle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLOR_ACTION,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: COLOR_ACTION,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },
  checkIcon: {
    width: 44,
    height: 44,
    resizeMode: 'contain',
  },

  // TEXTS
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLOR_PRIMARY,
    letterSpacing: 0.6,
    textAlign: 'center',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 13,
    color: COLOR_MUTED,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },

  // DETAILS CONTAINER
  detailsContainer: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: COLOR_BORDER,
    borderRadius: 12,
    padding: 14,
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLOR_MUTED,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLOR_PRIMARY,
  },
  detailValueVerified: {
    fontSize: 12,
    fontWeight: '800',
    color: COLOR_ACTION,
  },

  // ACTION BUTTON
  proceedButton: {
    width: '100%',
    height: 50,
    backgroundColor: COLOR_ACTION,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proceedButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLOR_SURFACE,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
