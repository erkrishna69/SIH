import { StyleSheet } from 'react-native';

const COLOR_PRIMARY = '#0F172A';
const COLOR_ACTION = '#1D4ED8';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E5E7EB';
const COLOR_SURFACE = '#FFFFFF';

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: COLOR_SURFACE,
    borderWidth: 1.5,
    borderColor: COLOR_BORDER,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  facilityInfo: {
    flex: 1,
    marginRight: 12,
  },
  facilityName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLOR_PRIMARY,
    marginBottom: 2,
  },
  facilityCode: {
    fontSize: 12,
    fontWeight: '600',
    color: COLOR_MUTED,
  },
  scorePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(29, 78, 216, 0.08)',
    borderWidth: 1,
    borderColor: COLOR_ACTION,
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLOR_ACTION,
  },
  completedTime: {
    fontSize: 12,
    fontWeight: '600',
    color: COLOR_MUTED,
    marginBottom: 8,
  },
  notesBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLOR_ACTION,
    marginBottom: 12,
  },
  notesText: {
    fontSize: 12,
    color: COLOR_PRIMARY,
    lineHeight: 17,
  },
  reportButton: {
    height: 40,
    borderWidth: 1.5,
    borderColor: COLOR_ACTION,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLOR_SURFACE,
  },
  reportButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLOR_ACTION,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLOR_MUTED,
    fontWeight: '600',
  },
});
