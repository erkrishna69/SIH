import { StyleSheet } from 'react-native';

const COLOR_ACTION = '#1D4ED8';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E2E8F0';

export const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginTop: 10,
  },
  container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLOR_BORDER,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginRight: 20,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: COLOR_ACTION,
  },
  tabIcon: {
    marginRight: 6,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLOR_MUTED,
  },
  tabLabelActive: {
    fontWeight: '800',
    color: COLOR_ACTION,
  },
});
