export type DashboardTabId = 'assigned' | 'completed' | 'violations';

export interface TabItem {
  id: DashboardTabId;
  label: string;
  count: number;
}

export interface TabSwitcherProps {
  activeTab: DashboardTabId;
  tabs: TabItem[];
  onTabChange: (tabId: DashboardTabId) => void;
}
