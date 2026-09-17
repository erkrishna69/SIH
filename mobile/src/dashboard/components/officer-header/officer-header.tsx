import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { AppIcon } from '../../../components/ui/AppIcon';
import { styles } from './officer-header.styles';
import { OfficerHeaderProps } from './officer-header.types';

const LOGO_IMAGE = require('../../../assets/logo.png');

export const OfficerHeader = ({ officer, onEndDuty, onPressProfile }: OfficerHeaderProps) => {
  const [imgError, setImgError] = React.useState(false);

  const getInitials = (fullName?: string): string => {
    if (!fullName) return 'OF';
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    if (parts.length === 1 && parts[0].length >= 2) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0]?.[0] || 'O').toUpperCase();
  };

  const avatarUrl = officer?.avatar?.url;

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
      <TouchableOpacity
        style={styles.profileCard}
        onPress={onPressProfile}
        activeOpacity={onPressProfile ? 0.75 : 1}
      >
        <View style={styles.avatarCircle}>
          {avatarUrl && !imgError ? (
            <Image
              source={{ uri: avatarUrl }}
              style={styles.avatarImage}
              onError={() => setImgError(true)}
            />
          ) : (
            <Text style={styles.avatarInitials}>{getInitials(officer?.name)}</Text>
          )}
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
      </TouchableOpacity>
    </View>
  );
};

export default OfficerHeader;
