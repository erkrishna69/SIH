import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, StatusBar, Animated, Easing } from 'react-native';
import { AppIcon } from '../components/ui/AppIcon';
import { LogoutConfirmationModal } from '../components/logout-modal/LogoutConfirmationModal';
import { styles } from './dashboard.styles';
import { DashboardScreenProps } from './dashboard.types';
import { OfficerHeader } from './components/officer-header/officer-header';
import { MetricRow } from './components/metric-row/metric-row';
import { TabSwitcher } from '../components/tab-switcher/tab-switcher';
import { DashboardTabId, TabItem } from '../components/tab-switcher/tab-switcher.types';
import { TasksScreen } from '../tasks/tasks';
import { CompletedScreen } from '../completed/completed';
import { ViolationsScreen } from '../violations/violations';
import { QuickAction } from './components/quick-action/quick-action';
import { getDashboardMetrics, DashboardMetrics } from '../services/inspection.service';
import { InspectionTaskData } from '../types/inspection.types';
import { realtimeService } from '../services/realtime.service';
import { ProfileScreen } from '../profile/ProfileScreen';

export const DashboardScreen = ({
  officer,
  onLogout,
  onStartInspection,
  onOpenScanner,
}: DashboardScreenProps) => {
  const [activeTab, setActiveTab] = useState<DashboardTabId>('assigned');
  const [bottomNavTab, setBottomNavTab] = useState<'dashboard' | 'profile'>('dashboard');
  const [showLogoutModal, setShowLogoutModal] = useState<boolean>(false);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    assignedCount: 0,
    completedCount: 0,
    violationsCount: 0,
    urgentAlertsCount: 0,
  });

  const headerAnim = useRef(new Animated.Value(0)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const tabsAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Subtle staggered entry animation (under 400ms total)
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 250,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(60),
        Animated.timing(statsAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(100),
        Animated.timing(tabsAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(140),
        Animated.timing(contentAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const getSectionAnimStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [8, 0],
        }),
      },
    ],
  });

  useEffect(() => {
    // Initial fetch
    getDashboardMetrics().then(setMetrics);

    // Connect real-time WebSocket to receive instant admin dispatches
    realtimeService.connect();

    const unsubDuty = realtimeService.on('DUTY_ASSIGNED', () => {
      getDashboardMetrics().then(setMetrics);
      setRefreshTrigger((prev) => prev + 1);
    });

    const unsubCancel = realtimeService.on('DUTY_CANCELLED', () => {
      getDashboardMetrics().then(setMetrics);
      setRefreshTrigger((prev) => prev + 1);
    });

    return () => {
      unsubDuty();
      unsubCancel();
      realtimeService.disconnect();
    };
  }, []);

  const tabs: TabItem[] = [
    { id: 'assigned', label: 'Assigned', count: metrics.assignedCount },
    { id: 'completed', label: 'Completed', count: metrics.completedCount },
    { id: 'violations', label: 'Violations', count: metrics.violationsCount },
  ];

  const handleStartInspection = (task: InspectionTaskData) => {
    if (onStartInspection) {
      onStartInspection(task);
    } else if (onOpenScanner) {
      onOpenScanner();
    }
  };

  // Show the Profile screen overlay when the Profile bottom tab is active
  if (bottomNavTab === 'profile') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        {/* Bottom nav still visible on profile screen so user can switch back */}
        <ProfileScreen officer={officer} />
        <View style={styles.bottomNavBar}>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setBottomNavTab('dashboard')}
            activeOpacity={0.7}
          >
            <AppIcon name="grid" size={17} color="#64748B" style={styles.navIcon} />
            <Text style={styles.navLabel}>Dashboard</Text>
          </TouchableOpacity>
          <View style={styles.navDivider} />
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setBottomNavTab('profile')}
            activeOpacity={0.7}
          >
            <AppIcon name="user" size={17} color="#1D4ED8" style={styles.navIcon} />
            <Text style={[styles.navLabel, styles.navLabelActive]}>Profile</Text>
          </TouchableOpacity>
        </View>
        <LogoutConfirmationModal
          visible={showLogoutModal}
          officerName={officer.name}
          officerId={officer.officerId}
          onConfirmLogout={() => {
            setShowLogoutModal(false);
            if (onLogout) onLogout();
          }}
          onCancel={() => setShowLogoutModal(false)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.mainContainer}>
        {/* 1. TOP BRANDING & OFFICER PROFILE CARD */}
        <Animated.View style={getSectionAnimStyle(headerAnim)}>
          <OfficerHeader
            officer={officer}
            onEndDuty={() => setShowLogoutModal(true)}
          />
        </Animated.View>

        {/* 2. KPI METRICS ROW (3-Column Unified Card) */}
        <Animated.View style={getSectionAnimStyle(statsAnim)}>
          <MetricRow metrics={metrics} onSelectMetricTab={setActiveTab} />
        </Animated.View>

        {/* 3. SEGMENTED UNDERLINE TAB SWITCHER */}
        <Animated.View style={getSectionAnimStyle(tabsAnim)}>
          <TabSwitcher activeTab={activeTab} tabs={tabs} onTabChange={setActiveTab} />
        </Animated.View>

        {/* 4. PRESERVED TAB VIEW PANES */}
        <Animated.View style={[{ flex: 1 }, getSectionAnimStyle(contentAnim)]}>
          <View style={styles.tabContentWrapper}>
            <View
              style={[
                styles.viewPane,
                { display: activeTab === 'assigned' ? 'flex' : 'none' },
              ]}
            >
              <TasksScreen
                refreshTrigger={refreshTrigger}
                onStartInspection={handleStartInspection}
              />
            </View>

            <View
              style={[
                styles.viewPane,
                { display: activeTab === 'completed' ? 'flex' : 'none' },
              ]}
            >
              <CompletedScreen />
            </View>

            <View
              style={[
                styles.viewPane,
                { display: activeTab === 'violations' ? 'flex' : 'none' },
              ]}
            >
              <ViolationsScreen />
            </View>
          </View>
        </Animated.View>

        {/* 5. QUICK ON-SITE SCAN LAUNCHER */}
        <QuickAction onScanOnSite={onOpenScanner || (() => {})} />

        {/* 6. BOTTOM NAVIGATION BAR */}
        <View style={styles.bottomNavBar}>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setBottomNavTab('dashboard')}
            activeOpacity={0.7}
          >
            <AppIcon
              name="grid"
              size={17}
              color={bottomNavTab === 'dashboard' ? '#1D4ED8' : '#64748B'}
              style={styles.navIcon}
            />
            <Text
              style={[
                styles.navLabel,
                bottomNavTab === 'dashboard' && styles.navLabelActive,
              ]}
            >
              Dashboard
            </Text>
          </TouchableOpacity>

          <View style={styles.navDivider} />

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setBottomNavTab('profile')}
            activeOpacity={0.7}
          >
            <AppIcon
              name="user"
              size={17}
              color={bottomNavTab === 'profile' ? '#1D4ED8' : '#64748B'}
              style={styles.navIcon}
            />
            <Text
              style={[
                styles.navLabel,
                bottomNavTab === 'profile' && styles.navLabelActive,
              ]}
            >
              Profile
            </Text>
          </TouchableOpacity>
        </View>

        {/* 7. SECURE LOGOUT CONFIRMATION MODAL */}
        <LogoutConfirmationModal
          visible={showLogoutModal}
          officerName={officer.name}
          officerId={officer.officerId}
          onConfirmLogout={() => {
            setShowLogoutModal(false);
            if (onLogout) onLogout();
          }}
          onCancel={() => setShowLogoutModal(false)}
        />
      </View>
    </SafeAreaView>
  );
};

export default DashboardScreen;
