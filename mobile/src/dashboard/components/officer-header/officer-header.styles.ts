import { StyleSheet } from 'react-native';

const COLOR_PRIMARY = '#0F172A';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E2E8F0';

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  // Top Branding Row
  topBrandingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLogo: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
    marginRight: 10,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLOR_PRIMARY,
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: COLOR_MUTED,
    marginTop: 1,
  },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLOR_BORDER,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  // Floating Officer Profile Card
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EFF6FF',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#BFDBFE',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 27,
    resizeMode: 'cover',
  },
  avatarInitials: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1D4ED8',
    letterSpacing: 0.5,
  },
  officerDetails: {
    flex: 1,
  },
  officerName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLOR_PRIMARY,
    letterSpacing: 0.2,
  },
  officerMeta: {
    fontSize: 12,
    fontWeight: '500',
    color: COLOR_MUTED,
    marginTop: 3,
  },
  zoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  zoneIcon: {
    marginRight: 4,
  },
  zoneText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLOR_MUTED,
  },
});
