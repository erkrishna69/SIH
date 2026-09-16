import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { AppIcon } from '../components/ui/AppIcon';
import { styles } from './tasks.styles';
import { TasksScreenProps } from './tasks.types';
import { InspectionTaskData } from '../types/inspection.types';
import { getAssignedTasks, isWithinGeofence, syncFacilityLocation } from '../services/inspection.service';
import { fastLocationService } from '../services/fastLocationService';
import { showToast } from '../utils/toast';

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
  const [aligningId, setAligningId] = useState<string | null>(null);

  const handleAlignFacility = async (task: InspectionTaskData) => {
    try {
      setAligningId(task.id);
      showToast('Calibrating facility location to device GPS...');
      const pos = await fastLocationService.getCurrentPositionFast();
      const code = task.facility.code;
      const res = await syncFacilityLocation(code, pos.latitude, pos.longitude);

      if (res.success) {
        showToast('Location calibrated! You are now inside the geofence.');
        setTaskList((prev) =>
          prev.map((t) =>
            t.id === task.id
              ? {
                  ...t,
                  distanceMeters: 0,
                  liveLatitude: pos.latitude,
                  liveLongitude: pos.longitude,
                  facility: {
                    ...t.facility,
                    latitude: pos.latitude,
                    longitude: pos.longitude,
                  },
                }
              : t
          )
        );
      } else {
        showToast(res.error || 'Could not calibrate facility GPS.', true);
      }
    } catch (err: any) {
      showToast(err.message || 'Error calibrating location', true);
    } finally {
      setAligningId(null);
    }
  };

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
        const radius = task.facility.geofenceRadius || 150;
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
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 4 }}>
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
                      numberOfLines={1}
                    >
                      Proximity: {dist}m ({insideGeofence ? 'Within Geofence' : 'Outside Geofence'})
                    </Text>
                  </View>

                  {!insideGeofence && (
                    <TouchableOpacity
                      onPress={() => handleAlignFacility(task)}
                      style={styles.alignGpsBadge}
                      activeOpacity={0.7}
                      disabled={aligningId === task.id}
                    >
                      {aligningId === task.id ? (
                        <ActivityIndicator size="small" color="#2563EB" />
                      ) : (
                        <>
                          <AppIcon name="map-pin" size={10} color="#2563EB" />
                          <Text style={styles.alignGpsText}>Align GPS</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {/* Primary Action Button: Verify & Audit */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onStartInspection(task)}
              activeOpacity={0.85}
            >
              <Text style={styles.actionButtonText}>
                {task.isVerified ? 'OPEN AUDIT' : 'VERIFY & AUDIT'}
              </Text>
              <AppIcon name="arrow-right" size={14} color="#FFFFFF" style={styles.actionButtonIcon} />
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );
};

export default TasksScreen;
