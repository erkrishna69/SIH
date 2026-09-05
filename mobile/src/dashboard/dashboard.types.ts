import { OfficerProfile } from '../types/auth.types';
import { InspectionTaskData } from '../types/inspection.types';

export interface DashboardScreenProps {
  officer: OfficerProfile;
  onLogout?: () => void;
  onStartInspection?: (task: InspectionTaskData) => void;
  onOpenScanner?: () => void;
}
