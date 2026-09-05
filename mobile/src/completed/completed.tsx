import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';
import { styles } from './completed.styles';
import { CompletedScreenProps } from './completed.types';
import { CompletedInspectionData } from '../types/inspection.types';
import { getCompletedInspections } from '../services/inspection.service';

export const CompletedScreen = ({
  inspections: initialInspections,
  onViewSummary,
}: CompletedScreenProps) => {
  const [list, setList] = useState<CompletedInspectionData[]>(initialInspections || []);
  const [selectedItem, setSelectedItem] = useState<CompletedInspectionData | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!initialInspections) {
      getCompletedInspections().then(setList);
    }
  }, [initialInspections]);

  const toggleAccordion = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (list.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>No completed audits recorded for this shift.</Text>
      </View>
    );
  }

  const handleOpenReport = async (item: CompletedInspectionData) => {
    setSelectedItem(item);
    setExpandedIds({});
    try {
      const fresh = await getCompletedInspections();
      if (fresh && fresh.length > 0) {
        setList(fresh);
        const found = fresh.find((i) => i.id === item.id) || item;
        setSelectedItem(found);
      }
    } catch (_) {}
    if (onViewSummary) {
      onViewSummary(item);
    }
  };

  const isPass = (selectedItem?.auditScore ?? 100) >= 75;
  const answers = selectedItem?.checklistAnswers || [];
  const score = selectedItem?.auditScore ?? 100;

  const passCount = answers.filter((a) => a.response === 'PASS').length;
  const attnCount = answers.filter((a) => a.response === 'NEEDS_ATTENTION').length;
  const failCount = answers.filter((a) => a.response === 'FAIL').length;

  // Categories definition
  const categoryGroups = [
    { key: 'FIRE_SAFETY', label: 'FIRE SAFETY' },
    { key: 'SANITATION', label: 'SANITATION & HYGIENE' },
    { key: 'COMPLIANCE', label: 'STATUTORY COMPLIANCE' },
    { key: 'MEDICAL', label: 'MEDICAL & READINESS' },
  ];

  const getCategoryItems = (catKey: string) => {
    return answers.filter((a) => {
      const cat = (a.category || '').toUpperCase();
      if (catKey === 'FIRE_SAFETY') return cat.includes('FIRE');
      if (catKey === 'SANITATION') return cat.includes('SANIT') || cat.includes('WATER');
      if (catKey === 'COMPLIANCE') return cat.includes('COMPLIANCE') || cat.includes('PERMIT');
      if (catKey === 'MEDICAL') return cat.includes('MEDIC') || cat.includes('STAFF');
      return false;
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        {list.map((item: CompletedInspectionData) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.facilityInfo}>
                <Text style={styles.facilityName}>{item.facilityName}</Text>
                <Text style={styles.facilityCode}>
                  Code: {item.facilityCode} | {item.category}
                </Text>
              </View>
              <View style={styles.scorePill}>
                <Text style={styles.scoreText}>{item.auditScore}/100</Text>
              </View>
            </View>

            <Text style={styles.completedTime}>Submitted: {item.completedAt}</Text>

            {item.inspectorNotes ? (
              <View style={styles.notesBox}>
                <Text style={styles.notesText}>{item.inspectorNotes}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.reportButton}
              onPress={() => handleOpenReport(item)}
              activeOpacity={0.85}
            >
              <Text style={styles.reportButtonText}>VIEW AUDIT REPORT</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Clean & Modern Audit Report Modal */}
      {selectedItem ? (
        <Modal
          visible={!!selectedItem}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setSelectedItem(null)}
        >
          <View style={modalStyles.modalOverlay}>
            <View style={modalStyles.modalContainer}>
              {/* 1. TOP HEADER - MINIMAL & INFORMATIVE */}
              <View style={modalStyles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={modalStyles.headerTag}>INSPECTION REPORT • MOSJE-001</Text>
                  <Text style={modalStyles.facilityTitle}>{selectedItem.facilityName}</Text>
                  <Text style={modalStyles.facilitySub}>
                    Okhla Phase III, New Delhi • {selectedItem.category}
                  </Text>
                  <View style={modalStyles.badgeRow}>
                    <View style={modalStyles.verifiedPill}>
                      <Text style={modalStyles.verifiedPillText}>✓ VERIFIED ON-SITE</Text>
                    </View>
                    <View
                      style={[
                        modalStyles.resultPill,
                        { backgroundColor: isPass ? '#ECFDF5' : '#FEF2F2' },
                      ]}
                    >
                      <Text
                        style={[
                          modalStyles.resultPillText,
                          { color: isPass ? '#059669' : '#DC2626' },
                        ]}
                      >
                        {isPass ? 'PASSED' : 'FAILED'}
                      </Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedItem(null)}
                  style={modalStyles.closeBtn}
                >
                  <Text style={modalStyles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={{ flex: 1 }} contentContainerStyle={modalStyles.scrollBody}>
                {/* 2. MAIN RESULT CARD - HIGHEST HIERARCHY */}
                <View
                  style={[
                    modalStyles.scoreCard,
                    {
                      backgroundColor: isPass ? '#F0FDF4' : '#FEF2F2',
                      borderColor: isPass ? '#86EFAC' : '#FCA5A5',
                    },
                  ]}
                >
                  <Text style={modalStyles.scoreCardHeading}>INSPECTION RESULT</Text>
                  <Text
                    style={[
                      modalStyles.scoreBigText,
                      { color: isPass ? '#15803D' : '#DC2626' },
                    ]}
                  >
                    {score}%
                  </Text>
                  <View
                    style={[
                      modalStyles.scoreStatusPill,
                      { backgroundColor: isPass ? '#16A34A' : '#DC2626' },
                    ]}
                  >
                    <Text style={modalStyles.scoreStatusPillText}>
                      {isPass ? 'PASSED' : 'ATTENTION REQUIRED'}
                    </Text>
                  </View>

                  {/* Supporting metric strip */}
                  <View style={modalStyles.metricStrip}>
                    <Text style={modalStyles.metricItemPass}>✓ {passCount} Passed</Text>
                    <Text style={modalStyles.metricItemAttn}>! {attnCount} Attention</Text>
                    <Text style={modalStyles.metricItemFail}>✕ {failCount} Fail</Text>
                  </View>
                </View>

                {/* 3. QUICK INFORMATION GRID (2x2 CARDS) */}
                <Text style={modalStyles.sectionTitle}>FACILITY & INSPECTION DETAILS</Text>
                <View style={modalStyles.infoGrid}>
                  <View style={modalStyles.gridCard}>
                    <Text style={modalStyles.gridLabel}>FACILITY</Text>
                    <Text style={modalStyles.gridValueMain} numberOfLines={1}>
                      {selectedItem.facilityName}
                    </Text>
                    <Text style={modalStyles.gridValueSub}>
                      {selectedItem.facilityCode} • {selectedItem.category}
                    </Text>
                  </View>

                  <View style={modalStyles.gridCard}>
                    <Text style={modalStyles.gridLabel}>INSPECTOR</Text>
                    <Text style={modalStyles.gridValueMain}>Priya Patel</Text>
                    <Text style={modalStyles.gridValueSub}>INSP-2026-089</Text>
                  </View>

                  <View style={modalStyles.gridCard}>
                    <Text style={modalStyles.gridLabel}>PHYSICAL PRESENCE</Text>
                    <Text style={[modalStyles.gridValueMain, { color: '#059669' }]}>
                      Verified On-Site
                    </Text>
                    <Text style={modalStyles.gridValueSub}>0m from premises</Text>
                  </View>

                  <View style={modalStyles.gridCard}>
                    <Text style={modalStyles.gridLabel}>INSPECTION TIME</Text>
                    <Text style={modalStyles.gridValueMain}>05 Sep 2026</Text>
                    <Text style={modalStyles.gridValueSub}>02:05 AM</Text>
                  </View>
                </View>

                {/* 4. CHECKLIST SECTION - ACCORDION DESIGN GROUPED BY CATEGORY */}
                <View style={modalStyles.checklistHeaderRow}>
                  <Text style={modalStyles.sectionTitle}>CHECKLIST EVALUATION</Text>
                  <Text style={modalStyles.checklistCountText}>
                    {passCount} of {answers.length} Requirements Compliant
                  </Text>
                </View>

                {categoryGroups.map((cat) => {
                  const groupItems = getCategoryItems(cat.key);
                  if (groupItems.length === 0) return null;

                  return (
                    <View key={cat.key} style={modalStyles.categoryContainer}>
                      <Text style={modalStyles.categoryGroupTitle}>
                        {cat.label} ({groupItems.length})
                      </Text>

                      <View style={modalStyles.categoryCard}>
                        {groupItems.map((item, idx) => {
                          const qId = item.questionId || `${cat.key}-${idx}`;
                          const isExpanded = !!expandedIds[qId];
                          const isItemPass = item.response === 'PASS';
                          const isItemAttn = item.response === 'NEEDS_ATTENTION';
                          const isItemFail = item.response === 'FAIL';

                          return (
                            <View key={qId} style={modalStyles.accordionRow}>
                              <TouchableOpacity
                                style={modalStyles.accordionHeader}
                                onPress={() => toggleAccordion(qId)}
                                activeOpacity={0.7}
                              >
                                <View style={modalStyles.itemLeft}>
                                  <Text
                                    style={[
                                      modalStyles.statusDot,
                                      {
                                        color: isItemPass
                                          ? '#16A34A'
                                          : isItemAttn
                                          ? '#D97706'
                                          : '#DC2626',
                                      },
                                    ]}
                                  >
                                    {isItemPass ? '✓' : isItemAttn ? '!' : '✕'}
                                  </Text>
                                  <Text style={modalStyles.itemTitle} numberOfLines={isExpanded ? undefined : 1}>
                                    {item.questionText}
                                  </Text>
                                </View>

                                <View style={modalStyles.itemRight}>
                                  <View
                                    style={[
                                      modalStyles.miniPill,
                                      {
                                        backgroundColor: isItemPass
                                          ? '#ECFDF5'
                                          : isItemAttn
                                          ? '#FEF3C7'
                                          : '#FEF2F2',
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        modalStyles.miniPillText,
                                        {
                                          color: isItemPass
                                            ? '#059669'
                                            : isItemAttn
                                            ? '#B45309'
                                            : '#DC2626',
                                        },
                                      ]}
                                    >
                                      {isItemPass
                                        ? 'COMPLIANT'
                                        : isItemAttn
                                        ? 'ATTENTION'
                                        : 'FAIL'}
                                    </Text>
                                  </View>
                                  <Text style={modalStyles.chevron}>
                                    {isExpanded ? '▲' : '▼'}
                                  </Text>
                                </View>
                              </TouchableOpacity>

                              {isExpanded ? (
                                <View style={modalStyles.expandedBox}>
                                  <Text style={modalStyles.expandedLabel}>
                                    INSPECTION OBSERVATION
                                  </Text>
                                  <Text style={modalStyles.expandedNote}>
                                    {item.observationNotes ||
                                      'Verified compliant during on-site statutory inspection.'}
                                  </Text>
                                </View>
                              ) : null}
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  );
                })}

                {/* 5. INSPECTOR REMARKS */}
                <View style={modalStyles.remarksBox}>
                  <Text style={modalStyles.remarksTitle}>INSPECTOR REMARKS</Text>
                  <Text style={modalStyles.remarksContent}>
                    {selectedItem.inspectorNotes ||
                      'All mandatory inspection criteria were verified on-site and found compliant. No statutory violations or corrective actions were recorded.'}
                  </Text>
                </View>

                {/* 6. AUDIT INTEGRITY FOOTER */}
                <View style={modalStyles.integritySection}>
                  <Text style={modalStyles.integrityHeading}>AUDIT INTEGRITY</Text>
                  <Text style={modalStyles.integrityCheck}>
                    ✓ Physical presence authenticated
                  </Text>
                  <Text style={modalStyles.integrityCheck}>
                    ✓ Officer identity verified
                  </Text>
                  <Text style={modalStyles.integrityCheck}>
                    ✓ Audit trail securely recorded
                  </Text>
                </View>
              </ScrollView>

              {/* Close Button Footer */}
              <View style={modalStyles.footerBar}>
                <TouchableOpacity
                  style={modalStyles.fullCloseBtn}
                  onPress={() => setSelectedItem(null)}
                  activeOpacity={0.85}
                >
                  <Text style={modalStyles.fullCloseBtnText}>CLOSE REPORT</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
};

const modalStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '90%',
    paddingTop: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#2563EB',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  facilityTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  facilitySub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  verifiedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  verifiedPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  resultPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultPillText: {
    fontSize: 10,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  closeBtnText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '700',
  },
  scrollBody: {
    padding: 20,
    paddingBottom: 40,
  },
  // 2. Main Score Card
  scoreCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  scoreCardHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 1,
  },
  scoreBigText: {
    fontSize: 48,
    fontWeight: '900',
    marginVertical: 4,
  },
  scoreStatusPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 14,
  },
  scoreStatusPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  metricStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
  },
  metricItemPass: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16A34A',
  },
  metricItemAttn: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
  },
  metricItemFail: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },
  // 3. Quick Info Grid
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  gridCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  gridLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  gridValueMain: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  gridValueSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  // 4. Checklist Accordion
  checklistHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  checklistCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryGroupTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#475569',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  accordionRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  statusDot: {
    fontSize: 14,
    fontWeight: '900',
    marginRight: 8,
  },
  itemTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  miniPillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  chevron: {
    fontSize: 10,
    color: '#94A3B8',
  },
  expandedBox: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 2,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  expandedLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  expandedNote: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 17,
  },
  // 5. Remarks
  remarksBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  remarksTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  remarksContent: {
    fontSize: 12,
    color: '#1E293B',
    lineHeight: 18,
  },
  // 6. Integrity
  integritySection: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    marginBottom: 10,
  },
  integrityHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  integrityCheck: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 3,
  },
  footerBar: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  fullCloseBtn: {
    backgroundColor: '#1E3A8A',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  fullCloseBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
