import { StyleSheet } from 'react-native';

const COLOR_PRIMARY = '#0F172A';
const COLOR_ACTION = '#1D4ED8';
const COLOR_MUTED = '#64748B';
const COLOR_BORDER = '#E2E8F0';
const COLOR_SURFACE = '#FFFFFF';

export const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: COLOR_SURFACE,
    borderWidth: 1,
    borderColor: COLOR_BORDER,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLOR_ACTION,
    letterSpacing: 0.5,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    marginRight: 4,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  facilityName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLOR_PRIMARY,
    marginBottom: 4,
  },
  facilityCode: {
    fontSize: 12,
    fontWeight: '600',
    color: COLOR_MUTED,
    marginBottom: 8,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressIcon: {
    marginRight: 5,
  },
  addressText: {
    fontSize: 12,
    color: COLOR_MUTED,
    fontWeight: '500',
    flex: 1,
  },

  // Proximity Amber Banner (Exactly like reference)
  proximityBanner: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  proximityBannerInside: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  proximityIcon: {
    marginRight: 6,
  },
  proximityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B45309',
    flexShrink: 1,
  },
  proximityTextInside: {
    color: '#15803D',
  },
  alignGpsBadge: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#93C5FD',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
  },
  alignGpsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
    marginLeft: 3,
  },

  // Verified Presence Strip
  verifiedStrip: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  verifiedStripText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
    marginLeft: 6,
  },

  // Primary Action Button (Blue with Arrow Right)
  actionButton: {
    backgroundColor: COLOR_ACTION,
    borderRadius: 10,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
    marginRight: 6,
  },
  actionButtonIcon: {
    marginLeft: 2,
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
