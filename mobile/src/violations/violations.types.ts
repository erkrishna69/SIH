import { ReportedViolationData } from '../types/inspection.types';

export interface ViolationsScreenProps {
  violations?: ReportedViolationData[];
  onSelectViolation?: (violation: ReportedViolationData) => void;
}
