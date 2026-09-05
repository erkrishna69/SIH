import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { AppIcon } from '../../../components/ui/AppIcon';
import { styles } from './metric-row.styles';
import { MetricRowProps } from './metric-row.types';

export const MetricRow = ({ metrics, onSelectMetricTab }: MetricRowProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.cardContainer}>
        {/* 1. Assigned Tasks Metric */}
        <TouchableOpacity
          style={styles.metricColumn}
          onPress={() => onSelectMetricTab && onSelectMetricTab('assigned')}
          activeOpacity={0.7}
        >
          <AppIcon name="file-text" size={22} color="#1D4ED8" style={styles.icon} />
          <Text style={[styles.count, { color: '#1D4ED8' }]}>
            {metrics.assignedCount}
          </Text>
          <Text style={styles.label}>ASSIGNED</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* 2. Completed Audits Metric */}
        <TouchableOpacity
          style={styles.metricColumn}
          onPress={() => onSelectMetricTab && onSelectMetricTab('completed')}
          activeOpacity={0.7}
        >
          <AppIcon name="check-circle" size={22} color="#16A34A" style={styles.icon} />
          <Text style={[styles.count, { color: '#16A34A' }]}>
            {metrics.completedCount}
          </Text>
          <Text style={styles.label}>COMPLETED</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* 3. Safety Alerts Metric */}
        <TouchableOpacity
          style={styles.metricColumn}
          onPress={() => onSelectMetricTab && onSelectMetricTab('violations')}
          activeOpacity={0.7}
        >
          <AppIcon name="bell" size={22} color="#F59E0B" style={styles.icon} />
          <Text style={[styles.count, { color: '#F59E0B' }]}>
            {metrics.violationsCount}
          </Text>
          <Text style={styles.label}>ALERTS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MetricRow;
