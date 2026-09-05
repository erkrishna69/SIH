import { StyleSheet } from 'react-native';

const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E2E8F0';

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EFF6FF',
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  metricColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 6,
  },
  count: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  label: {
    fontSize: 10,
    fontWeight: '800',
    color: COLOR_MUTED,
    letterSpacing: 0.6,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 48,
    backgroundColor: COLOR_BORDER,
  },
});
