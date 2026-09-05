import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { AppIcon } from '../ui/AppIcon';
import { styles } from './tab-switcher.styles';
import { TabSwitcherProps, TabItem, DashboardTabId } from './tab-switcher.types';

export const TabSwitcher = ({ activeTab, tabs, onTabChange }: TabSwitcherProps) => {
  const getTabIcon = (id: DashboardTabId, isActive: boolean) => {
    const iconColor = isActive ? '#1D4ED8' : '#64748B';
    const alertColor = isActive ? '#DC2626' : '#D97706';

    switch (id) {
      case 'assigned':
        return <AppIcon name="file-text" size={13} color={iconColor} style={styles.tabIcon} />;
      case 'completed':
        return <AppIcon name="check-circle" size={13} color={iconColor} style={styles.tabIcon} />;
      case 'violations':
        return <AppIcon name="alert-triangle" size={13} color={alertColor} style={styles.tabIcon} />;
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {tabs.map((tab: TabItem) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => onTabChange(tab.id)}
              activeOpacity={0.7}
            >
              {getTabIcon(tab.id, isActive)}
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label} ({tab.count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default TabSwitcher;
