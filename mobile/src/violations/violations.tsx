import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { styles } from './violations.styles';
import { ViolationsScreenProps } from './violations.types';
import { ReportedViolationData } from '../types/inspection.types';
import { getReportedViolations } from '../services/inspection.service';

export const ViolationsScreen = ({
  violations: initialViolations,
  onSelectViolation,
}: ViolationsScreenProps) => {
  const [list, setList] = useState<ReportedViolationData[]>(initialViolations || []);

  useEffect(() => {
    if (!initialViolations) {
      getReportedViolations().then(setList);
    }
  }, [initialViolations]);

  if (list.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>No active safety hazards or violations recorded.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {list.map((item: ReportedViolationData) => {
        const severityStyle =
          item.severity === 'CRITICAL'
            ? styles.severityCritical
            : item.severity === 'HIGH'
            ? styles.severityHigh
            : item.severity === 'MEDIUM'
            ? styles.severityMedium
            : styles.severityLow;

        const severityTextStyle =
          item.severity === 'CRITICAL'
            ? styles.severityTextCritical
            : item.severity === 'HIGH'
            ? styles.severityTextHigh
            : item.severity === 'MEDIUM'
            ? styles.severityTextMedium
            : styles.severityTextLow;

        return (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            onPress={() => onSelectViolation && onSelectViolation(item)}
            activeOpacity={0.85}
          >
            {/* Header: Severity Badge & Status */}
            <View style={styles.cardHeader}>
              <View style={[styles.severityBadge, severityStyle]}>
                <Text style={severityTextStyle}>{item.severity}</Text>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>
            </View>

            {/* Violation Details */}
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.facilityName}>Premises: {item.facilityName}</Text>

            {/* Footer: Category and Date */}
            <View style={styles.footer}>
              <Text style={styles.categoryText}>{item.category}</Text>
              <Text style={styles.reportedTime}>{item.reportedAt}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

export default ViolationsScreen;
