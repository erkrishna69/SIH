import { StyleSheet } from 'react-native';

const COLOR_SURFACE = '#FFFFFF';
const COLOR_BACKGROUND = '#F8FAFC';
const COLOR_ACTION = '#1D4ED8';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E2E8F0';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLOR_SURFACE,
  },
  mainContainer: {
    flex: 1,
    backgroundColor: COLOR_BACKGROUND,
  },
  tabContentWrapper: {
    flex: 1,
  },
  viewPane: {
    flex: 1,
  },

  // Bottom Navigation Bar (Matching reference screenshot)
  bottomNavBar: {
    height: 60,
    backgroundColor: COLOR_SURFACE,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    marginBottom: 2,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLOR_MUTED,
  },
  navLabelActive: {
    fontWeight: '700',
    color: COLOR_ACTION,
  },
  navDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLOR_BORDER,
  },
});
