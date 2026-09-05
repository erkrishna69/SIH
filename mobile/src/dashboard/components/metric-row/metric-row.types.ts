import { DashboardMetrics } from '../../../services/inspection.service';

export interface MetricRowProps {
  metrics: DashboardMetrics;
  onSelectMetricTab?: (tabId: 'assigned' | 'completed' | 'violations') => void;
}
