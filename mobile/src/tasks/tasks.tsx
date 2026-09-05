import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { AppIcon } from '../components/ui/AppIcon';
import { styles } from './tasks.styles';
import { TasksScreenProps } from './tasks.types';
import { InspectionTaskData } from '../types/inspection.types';
import { getAssignedTasks, isWithinGeofence } from '../services/inspection.service';
import { fastLocationService } from '../services/fastLocationService';
import { CctvSurveillanceModal } from '../components/cctv-viewer/CctvSurveillanceModal';

function calculateHaversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

export const TasksScreen = ({ tasks: initialTasks, refreshTrigger, onStartInspection }: TasksScreenProps) => {
  const [taskList, setTaskList] = useState<InspectionTaskData[]>(initialTasks || []);
  const [cctvModalState, setCctvModalState] = useState<{
    visible: boolean;
    facilityId: string;
    facilityName: string;
    inspectionId?: string;
    isVerified?: boolean;
  }>({
    visible: false,
    facilityId: '',
    facilityName: '',
  });

  useEffect(() => {
    let isMounted = true;
    const fetchTasksWithLocation = async () => {
      try {
        let liveLat: number | undefined;
        let liveLng: number | undefined;
        try {
          const fastLoc = await fastLocationService.getCurrentPositionFast();
          liveLat = fastLoc.latitude;
          liveLng = fastLoc.longitude;
        } catch (_) {}

        const tasks = await getAssignedTasks(liveLat, liveLng);
        if (isMounted) {
          if (liveLat && liveLng) {
            const mapped = tasks.map((t) => {
              const facLat = t.facility.latitude || 28.557753;
              const facLng = t.facility.longitude || 77.374533;
              const dist = calculateHaversineMeters(liveLat!, liveLng!, facLat, facLng);
              return {
                ...t,
                distanceMeters: dist,
                liveLatitude: liveLat,
                liveLongitude: liveLng,
              };
            });
            setTaskList(mapped);
          } else {
            setTaskList(tasks);
          }
        }
      } catch (err) {
        console.error('Task fetch error:', err);
      }
    };

    fetchTasksWithLocation();

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  if (taskList.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>No inspection duties assigned for today.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {taskList.map((task: InspectionTaskData) => {
        const radius = task.facility.geofenceRadius || 157;
        const insideGeofence = isWithinGeofence(task.distanceMeters, radius);
        const dist = task.verificationDistanceMeters ?? task.distanceMeters ?? 0;

        return (
          <View key={task.id} style={styles.card}>
            {/* Header: Category Badge on left, Scheduled Time with Calendar on right */}
            <View style={styles.cardHeader}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{task.facility.category}</Text>
              </View>
              <View style={styles.timeRow}>
                <AppIcon name="calendar" size={13} color="#334155" style={styles.timeIcon} />
                <Text style={styles.timeText}>
                  Scheduled: {task.scheduledTime || '02:05 AM'}
                </Text>
              </View>
            </View>

            {/* Facility Information */}
            <Text style={styles.facilityName}>{task.facility.name}</Text>
            <Text style={styles.facilityCode}>Code: {task.facility.code}</Text>

            {/* Address Row with Pin Icon */}
            <View style={styles.addressRow}>
              <AppIcon name="map-pin" size={12} color="#64748B" style={styles.addressIcon} />
              <Text style={styles.addressText} numberOfLines={1}>
                {task.facility.address || 'Okhla Phase III, New Delhi'}
              </Text>
            </View>

            {/* Proximity / Geofence Banner */}
            {task.isVerified ? (
              <View style={styles.verifiedStrip}>
                <AppIcon name="check-circle" size={14} color="#16A34A" />
                <Text style={styles.verifiedStripText}>
                  Authenticated on-site ({dist}m from facility)
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.proximityBanner,
                  insideGeofence && styles.proximityBannerInside,
                ]}
              >
                <AppIcon
                  name="map-pin"
                  size={13}
                  color={insideGeofence ? '#15803D' : '#D97706'}
                  style={styles.proximityIcon}
                />
                <Text
                  style={[
                    styles.proximityText,
                    insideGeofence && styles.proximityTextInside,
                  ]}
                >
                  Proximity: {dist}m ({insideGeofence ? 'Within Geofence' : 'Outside Geofence'})
                </Text>
              </View>
            )}

            {/* Action Buttons Row: CCTV & Audit */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: '#1E293B',
                  borderWidth: 1,
                  borderColor: '#334155',
                  borderRadius: 6,
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
                onPress={() => setCctvModalState({
                  visible: true,
                  facilityId: task.facility.id || task.facility.code,
                  facilityName: task.facility.name,
                  inspectionId: task.id,
                  isVerified: !!task.isVerified,
                })}
              >
                <AppIcon name="videocam" size={14} color="#38BDF8" />
                <Text style={{ color: '#38BDF8', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>
                  LIVE CCTV ({task.isVerified ? 'UNLOCKED' : 'LOCKED'})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { flex: 1.4, marginTop: 0 }]}
                onPress={() => onStartInspection(task)}
                activeOpacity={0.85}
              >
                <Text style={styles.actionButtonText}>
                  {task.isVerified ? 'OPEN AUDIT' : 'VERIFY & AUDIT'}
                </Text>
                <AppIcon name="arrow-right" size={14} color="#FFFFFF" style={styles.actionButtonIcon} />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      <CctvSurveillanceModal
        visible={cctvModalState.visible}
        facilityId={cctvModalState.facilityId}
        facilityName={cctvModalState.facilityName}
        inspectionId={cctvModalState.inspectionId}
        isPresenceVerified={cctvModalState.isVerified}
        onClose={() => setCctvModalState((prev) => ({ ...prev, visible: false }))}
      />
    </ScrollView>
  );
};

export default TasksScreen;
