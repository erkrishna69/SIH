import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { AppIcon } from '../../../components/ui/AppIcon';
import { styles } from './officer-header.styles';
import { OfficerHeaderProps } from './officer-header.types';

const LOGO_IMAGE = require('../../../assets/logo.png');

export const OfficerHeader = ({ officer, onEndDuty }: OfficerHeaderProps) => {
  return (
    <View style={styles.container}>
      {/* 1. Top Branding & Exit Row */}
      <View style={styles.topBrandingRow}>
        <View style={styles.brandLeft}>
          <Image source={LOGO_IMAGE} style={styles.brandLogo} />
          <View>
            <Text style={styles.brandTitle}>NIRIKSHAN</Text>
            <Text style={styles.brandSubtitle}>National Inspection Gateway</Text>
          </View>
        </View>

        {onEndDuty ? (
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={onEndDuty}
            activeOpacity={0.7}
          >
            <AppIcon name="logout" size={16} color="#334155" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* 2. Officer Profile Floating Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <AppIcon name="person" size={26} color="#1D4ED8" />
        </View>

        <View style={styles.officerDetails}>
          <Text style={styles.officerName}>{officer.name}</Text>
          <Text style={styles.officerMeta}>
            ID: {officer.officerId}  •  Badge: {officer.badgeNumber || 'DL-IND-9012'}
          </Text>
          <View style={styles.zoneRow}>
            <AppIcon name="map-pin" size={11} color="#64748B" style={styles.zoneIcon} />
            <Text style={styles.zoneText}>
              {officer.jurisdictionZone || 'North Regional Division'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default OfficerHeader;
