import { InspectionTaskData } from '../types/inspection.types';

export interface TasksScreenProps {
  tasks?: InspectionTaskData[];
  refreshTrigger?: number;
  onStartInspection: (task: InspectionTaskData) => void;
}
