import { CompletedInspectionData } from '../types/inspection.types';

export interface CompletedScreenProps {
  inspections?: CompletedInspectionData[];
  onViewSummary?: (inspection: CompletedInspectionData) => void;
}
