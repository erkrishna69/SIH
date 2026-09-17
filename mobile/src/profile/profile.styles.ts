import { StyleSheet } from 'react-native';

const COLOR_PRIMARY = '#0F172A';
const COLOR_ACTION = '#1D4ED8';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E2E8F0';
const COLOR_SURFACE = '#FFFFFF';
const COLOR_BG = '#F8FAFC';
const COLOR_SUCCESS = '#16A34A';
const COLOR_DANGER = '#DC2626';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR_BG,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },

  // 1. Top Identity Card
  identityCard: {
    backgroundColor: COLOR_SURFACE,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLOR_BORDER,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  identityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  officialPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  officialPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLOR_ACTION,
    letterSpacing: 0.6,
  },
  dutyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  dutyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLOR_SUCCESS,
    marginRight: 6,
  },
  dutyPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#065F46',
  },

  identityMain: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  officerMetaCol: {
    flex: 1,
  },
  officerName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLOR_PRIMARY,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  officerRole: {
    fontSize: 12,
    fontWeight: '700',
    color: COLOR_ACTION,
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeTag: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },

  // 2. Metrics Summary Grid
  statsGrid: {
    flexDirection: 'row',
    backgroundColor: COLOR_SURFACE,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLOR_BORDER,
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: '70%',
    backgroundColor: COLOR_BORDER,
    alignSelf: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: COLOR_PRIMARY,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLOR_MUTED,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },

  // Section Headers
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
  },

  // 3. Information Card
  infoCard: {
    backgroundColor: COLOR_SURFACE,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLOR_BORDER,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  infoLabelCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoIcon: {
    marginRight: 10,
  },
  infoLabelText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  infoValueText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLOR_PRIMARY,
    textAlign: 'right',
    maxWidth: '55%',
  },

  // 4. Security Highlights Card
  securityCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  securityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#15803D',
    marginLeft: 8,
  },
  securityText: {
    fontSize: 11,
    color: '#166534',
    lineHeight: 16,
  },

  // 5. Action Buttons
  actionRow: {
    gap: 12,
  },
  backToDashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLOR_ACTION,
    borderRadius: 12,
    paddingVertical: 13,
    elevation: 2,
  },
  backToDashText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginRight: 8,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  signOutText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLOR_DANGER,
    marginLeft: 8,
  },
});
