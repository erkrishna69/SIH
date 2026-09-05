import { StyleSheet } from 'react-native';

const COLOR_PRIMARY = '#0F172A';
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
    alignItems: 'center',
    marginBottom: 10,
  },

  // INDUSTRIAL SAFETY SEMANTIC SEVERITY BADGES
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  severityCritical: {
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
  },
  severityHigh: {
    backgroundColor: '#FFF7ED',
    borderColor: '#EA580C',
  },
  severityMedium: {
    backgroundColor: '#FFFBEB',
    borderColor: '#D97706',
  },
  severityLow: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },
  severityTextCritical: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DC2626',
    letterSpacing: 0.5,
  },
  severityTextHigh: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 0.5,
  },
  severityTextMedium: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
    letterSpacing: 0.5,
  },
  severityTextLow: {
    fontSize: 11,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.5,
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLOR_MUTED,
    letterSpacing: 0.4,
  },

  title: {
    fontSize: 15,
    fontWeight: '800',
    color: COLOR_PRIMARY,
    marginBottom: 4,
    lineHeight: 20,
  },
  facilityName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLOR_MUTED,
    marginBottom: 10,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLOR_BORDER,
    paddingTop: 10,
    marginTop: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLOR_PRIMARY,
  },
  reportedTime: {
    fontSize: 12,
    color: COLOR_MUTED,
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
