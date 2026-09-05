import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { styles } from './checklist.styles';
import { InspectionTaskData } from '../types/inspection.types';
import {
  submitInspectionAudit,
  ChecklistAnswerPayload,
} from '../services/inspection.service';
import { showToast } from '../utils/toast';

interface ChecklistItemConfig {
  id: string;
  category: string;
  categoryLabel: string;
  text: string;
}

const DEFAULT_CHECKLIST: ChecklistItemConfig[] = [
  // Fire & Safety
  {
    id: 'FS-01',
    category: 'FIRE_SAFETY',
    categoryLabel: 'FIRE & SAFETY',
    text: 'Fire extinguishers inspected, pressurized & within valid certification date.',
  },
  {
    id: 'FS-02',
    category: 'FIRE_SAFETY',
    categoryLabel: 'FIRE & SAFETY',
    text: 'Emergency evacuation routes, fire exits & stairwells clear and unblocked.',
  },
  {
    id: 'FS-03',
    category: 'FIRE_SAFETY',
    categoryLabel: 'FIRE & SAFETY',
    text: 'Smoke alarms, electrical breaker boxes & emergency lights functional.',
  },
  // Sanitation & Water
  {
    id: 'SN-01',
    category: 'SANITATION',
    categoryLabel: 'SANITATION & WATER',
    text: 'Potable drinking water supply certified and tested safe for occupants.',
  },
  {
    id: 'SN-02',
    category: 'SANITATION',
    categoryLabel: 'SANITATION & WATER',
    text: 'Sanitation facilities, washrooms & residential wards clean and hygienic.',
  },
  {
    id: 'SN-03',
    category: 'SANITATION',
    categoryLabel: 'SANITATION & WATER',
    text: 'Biohazard & medical waste segregation protocol followed properly.',
  },
  // Regulatory & Statutory
  {
    id: 'RC-01',
    category: 'COMPLIANCE',
    categoryLabel: 'STATUTORY PERMITS',
    text: 'Valid Government Department Registration & State Operating License displayed.',
  },
  {
    id: 'RC-02',
    category: 'COMPLIANCE',
    categoryLabel: 'STATUTORY PERMITS',
    text: 'Building fitness certificate & municipal fire NOC up to date.',
  },
  // Medical & Readiness
  {
    id: 'MR-01',
    category: 'MEDICAL',
    categoryLabel: 'MEDICAL & STAFF',
    text: 'First-aid station stocked with emergency medicines & lifesaving equipment.',
  },
  {
    id: 'MR-02',
    category: 'MEDICAL',
    categoryLabel: 'MEDICAL & STAFF',
    text: 'Qualified medical/counseling personnel present on duty as per roster.',
  },
];

interface ChecklistScreenProps {
  task: InspectionTaskData;
  verifiedPresenceData?: {
    facilityCode: string;
    facilityName: string;
    distanceMeters: number;
  } | null;
  onAuditCompleted: () => void;
  onCancel: () => void;
}

export const ChecklistScreen: React.FC<ChecklistScreenProps> = ({
  task,
  verifiedPresenceData,
  onAuditCompleted,
  onCancel,
}) => {
  // State for responses: questionId -> 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE'
  const [answers, setAnswers] = useState<
    Record<string, 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE'>
  >(() => {
    const initial: Record<string, 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE'> = {};
    DEFAULT_CHECKLIST.forEach((q) => {
      initial[q.id] = 'PASS';
    });
    return initial;
  });

  // Observation notes for items marked FAIL or NEEDS_ATTENTION
  const [observations, setObservations] = useState<Record<string, string>>({});
  const [inspectorNotes, setInspectorNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Live Score Calculation
  // Base 100
  // FAIL: -15 pts
  // NEEDS_ATTENTION: -5 pts
  const calculateLiveScore = (): number => {
    let score = 100;
    Object.values(answers).forEach((resp) => {
      if (resp === 'FAIL') score -= 15;
      if (resp === 'NEEDS_ATTENTION') score -= 5;
    });
    return Math.max(0, score);
  };

  const currentScore = calculateLiveScore();
  const isCompliant = currentScore >= 75;

  const handleSelectResponse = (
    qId: string,
    resp: 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE'
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: resp,
    }));
  };

  const handleObservationChange = (qId: string, text: string) => {
    setObservations((prev) => ({
      ...prev,
      [qId]: text,
    }));
  };

  const handleSubmitAudit = async () => {
    setIsSubmitting(true);
    try {
      showToast('Submitting official audit report...');

      const payload: ChecklistAnswerPayload[] = DEFAULT_CHECKLIST.map((q) => ({
        questionId: q.id,
        category: q.category,
        questionText: q.text,
        response: answers[q.id] || 'PASS',
        observationNotes: observations[q.id] || '',
      }));

      const res = await submitInspectionAudit(
        task.id,
        task.facility.code,
        payload,
        currentScore,
        inspectorNotes
      );

      if (res.success) {
        showToast(`Audit Completed! Official Score: ${currentScore}/100`);
        onAuditCompleted();
      } else {
        showToast(res.error || 'Failed to submit audit report.', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Error communicating with server.', true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const facName = verifiedPresenceData?.facilityName || task.facility.name;
  const facCode = verifiedPresenceData?.facilityCode || task.facility.code;
  const dist = verifiedPresenceData?.distanceMeters ?? task.distanceMeters ?? 0;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Facility Card */}
        <View style={styles.headerCard}>
          <View style={styles.headerTopRow}>
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>OFFICIAL ON-SITE AUDIT</Text>
            </View>
            <View style={styles.verifiedPill}>
              <Text style={styles.verifiedPillText}>✓ Verified ({dist}m)</Text>
            </View>
          </View>
          <Text style={styles.facilityName}>{facName}</Text>
          <Text style={styles.facilitySub}>
            Premises Code: {facCode} • Category: {task.facility.category}
          </Text>
        </View>

        {/* Dynamic Live Score Card */}
        <View style={styles.scoreCard}>
          <View style={styles.scoreLeft}>
            <Text style={styles.scoreLabel}>REAL-TIME AUDIT SCORE</Text>
            <Text
              style={[
                styles.scoreValue,
                { color: isCompliant ? '#10B981' : '#EF4444' },
              ]}
            >
              {currentScore}/100
            </Text>
          </View>
          <View
            style={[
              styles.scoreStatusBadge,
              {
                backgroundColor: isCompliant
                  ? 'rgba(16, 185, 129, 0.15)'
                  : 'rgba(239, 68, 68, 0.15)',
              },
            ]}
          >
            <Text
              style={[
                styles.scoreStatusText,
                { color: isCompliant ? '#059669' : '#DC2626' },
              ]}
            >
              {isCompliant ? 'COMPLIANT (PASS)' : 'ACTION REQUIRED'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>MANDATORY STATUTORY CHECKLIST</Text>

        {/* Checklist Questions */}
        {DEFAULT_CHECKLIST.map((q, idx) => {
          const selected = answers[q.id];
          const hasIssue = selected === 'FAIL' || selected === 'NEEDS_ATTENTION';

          return (
            <View key={q.id} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{q.categoryLabel}</Text>
                </View>
                <Text style={styles.qNumberText}>#{idx + 1}</Text>
              </View>

              <Text style={styles.questionText}>{q.text}</Text>

              {/* 4 Response Pills */}
              <View style={styles.responsesRow}>
                <TouchableOpacity
                  style={[
                    styles.responseBtn,
                    selected === 'PASS' && styles.passBtnActive,
                  ]}
                  onPress={() => handleSelectResponse(q.id, 'PASS')}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.responseBtnText,
                      selected === 'PASS' && styles.passTextActive,
                    ]}
                  >
                    PASS
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.responseBtn,
                    selected === 'NEEDS_ATTENTION' && styles.attentionBtnActive,
                  ]}
                  onPress={() => handleSelectResponse(q.id, 'NEEDS_ATTENTION')}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.responseBtnText,
                      selected === 'NEEDS_ATTENTION' && styles.attentionTextActive,
                    ]}
                  >
                    ATTN
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.responseBtn,
                    selected === 'FAIL' && styles.failBtnActive,
                  ]}
                  onPress={() => handleSelectResponse(q.id, 'FAIL')}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.responseBtnText,
                      selected === 'FAIL' && styles.failTextActive,
                    ]}
                  >
                    FAIL
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.responseBtn,
                    selected === 'NOT_APPLICABLE' && styles.naBtnActive,
                  ]}
                  onPress={() => handleSelectResponse(q.id, 'NOT_APPLICABLE')}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.responseBtnText,
                      selected === 'NOT_APPLICABLE' && styles.naTextActive,
                    ]}
                  >
                    N/A
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Expandable observation input if defect/violation noted */}
              {hasIssue && (
                <View style={styles.observationBox}>
                  <Text style={styles.observationLabel}>
                    DEFICIENCY / VIOLATION DETAILS:
                  </Text>
                  <TextInput
                    style={styles.observationInput}
                    placeholder="Enter observation notes / specific infraction..."
                    placeholderTextColor="#94A3B8"
                    value={observations[q.id] || ''}
                    onChangeText={(t) => handleObservationChange(q.id, t)}
                    multiline
                  />
                </View>
              )}
            </View>
          );
        })}

        {/* Inspector Remarks Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>INSPECTOR FINAL REMARKS & DIRECTIVES</Text>
          <TextInput
            style={styles.summaryInput}
            placeholder="Provide comprehensive field remarks or statutory enforcement instructions..."
            placeholderTextColor="#94A3B8"
            value={inspectorNotes}
            onChangeText={setInspectorNotes}
            multiline
          />
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          onPress={handleSubmitAudit}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitBtnText}>
              SUBMIT OFFICIAL AUDIT REPORT ({currentScore}/100)
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={onCancel}
          disabled={isSubmitting}
        >
          <Text style={styles.cancelBtnText}>Pause / Return to Dashboard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ChecklistScreen;
