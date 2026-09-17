import React, { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity } from 'react-native';
import { AppIcon } from '../components/ui/AppIcon';
import { OfficerProfile } from '../types/auth.types';
import { DashboardMetrics } from '../services/inspection.service';
import { styles } from './profile.styles';

interface ProfileScreenProps {
  officer: OfficerProfile;
  metrics?: DashboardMetrics;
  onLogout: () => void;
  onBackToDashboard: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  officer,
  metrics,
  onLogout,
  onBackToDashboard,
}) => {
  const [avatarErr, setAvatarErr] = useState(false);

  const getInitials = (name?: string): string => {
    if (!name) return 'OF';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return (parts[0]?.[0] || 'O').toUpperCase();
  };

  const formatDateTime = (dateStr?: string): string => {
    if (!dateStr) return 'Active Today';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'Active Session';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }) + ' ' + d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Active Session';
    }
  };

  const avatarUrl = officer.avatar?.url;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Official Identity Card */}
        <View style={styles.identityCard}>
          <View style={styles.identityHeader}>
            <View style={styles.officialPill}>
              <Text style={styles.officialPillText}>OFFICIAL FIELD INSPECTOR</Text>
            </View>
            <View style={styles.dutyPill}>
              <View style={styles.dutyDot} />
              <Text style={styles.dutyPillText}>
                {officer.dutyStatus || 'ON DUTY'}
              </Text>
            </View>
          </View>

          <View style={styles.identityMain}>
            <View style={styles.avatarContainer}>
              {avatarUrl && !avatarErr ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={styles.avatarImage}
                  onError={() => setAvatarErr(true)}
                />
              ) : (
                <Text style={styles.avatarInitials}>{getInitials(officer.name)}</Text>
              )}
            </View>

            <View style={styles.officerMetaCol}>
              <Text style={styles.officerName}>{officer.name}</Text>
              <Text style={styles.officerRole}>
                {officer.role === 'INSPECTOR' ? 'FIELD INSPECTION OFFICER' : (officer.role || 'FIELD OFFICER')}
              </Text>

              <View style={styles.badgeRow}>
                <View style={styles.badgeTag}>
                  <Text style={styles.badgeTagText}>ID: {officer.officerId}</Text>
                </View>
                <View style={styles.badgeTag}>
                  <Text style={styles.badgeTagText}>Badge: {officer.badgeNumber || 'DL-IND-9012'}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* 2. Operational Metrics Overview */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{metrics?.assignedCount ?? 0}</Text>
            <Text style={styles.statLabel}>Assigned</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: '#16A34A' }]}>
              {metrics?.completedCount ?? 0}
            </Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: '#DC2626' }]}>
              {metrics?.violationsCount ?? 0}
            </Text>
            <Text style={styles.statLabel}>Violations</Text>
          </View>
        </View>

        {/* 3. Official Deployment & Assignment Details */}
        <Text style={styles.sectionHeader}>Deployment & Assignment</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoLabelCol}>
              <AppIcon name="map-pin" size={15} color="#64748B" style={styles.infoIcon} />
              <Text style={styles.infoLabelText}>Primary Zone</Text>
            </View>
            <Text style={styles.infoValueText} numberOfLines={1}>
              {officer.jurisdictionZone || 'North Regional Division'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoLabelCol}>
              <AppIcon name="shield" size={15} color="#64748B" style={styles.infoIcon} />
              <Text style={styles.infoLabelText}>Authorized Circles</Text>
            </View>
            <Text style={styles.infoValueText} numberOfLines={1}>
              {officer.allowedJurisdictions && officer.allowedJurisdictions.length > 0
                ? officer.allowedJurisdictions.join(', ')
                : 'All Assigned Circles'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoLabelCol}>
              <AppIcon name="user" size={15} color="#64748B" style={styles.infoIcon} />
              <Text style={styles.infoLabelText}>Official Email</Text>
            </View>
            <Text style={styles.infoValueText} numberOfLines={1}>
              {officer.email || 'officer@nirikshan.gov.in'}
            </Text>
          </View>

          <View style={[styles.infoRow, styles.infoRowLast]}>
            <View style={styles.infoLabelCol}>
              <AppIcon name="clock" size={15} color="#64748B" style={styles.infoIcon} />
              <Text style={styles.infoLabelText}>Last Active Session</Text>
            </View>
            <Text style={styles.infoValueText} numberOfLines={1}>
              {formatDateTime(officer.lastLoginAt)}
            </Text>
          </View>
        </View>

        {/* 4. Security & Cryptographic Standard */}
        <Text style={styles.sectionHeader}>Hardware & Security Protocol</Text>
        <View style={styles.securityCard}>
          <View style={styles.securityHeader}>
            <AppIcon name="lock" size={16} color="#15803D" />
            <Text style={styles.securityTitle}>Multi-Factor Verification Active</Text>
          </View>
         
        </View>

        {/* 5. Navigation & Logout Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.backToDashBtn}
            onPress={onBackToDashboard}
            activeOpacity={0.8}
          >
            <Text style={styles.backToDashText}>Back to Field Dashboard</Text>
            <AppIcon name="arrow-right" size={16} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signOutBtn}
            onPress={onLogout}
            activeOpacity={0.7}
          >
            <AppIcon name="logout" size={16} color="#DC2626" />
            <Text style={styles.signOutText}>End Duty / Secure Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
