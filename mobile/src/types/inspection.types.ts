
export interface FacilityData {
  id: string;
  code: string;
  name: string;
  category: 'HOSPITAL' | 'SCHOOL' | 'FOOD_OUTLET' | 'COMMERCIAL';
  address: string;
  contactPerson: string;
  contactPhone: string;
  latitude: number;
  longitude: number;
  geofenceRadius: number; // in meters
}

export interface InspectionTaskData {
  id: string;
  facility: FacilityData;
  scheduledTime: string;
  priority: 'HIGH' | 'NORMAL' | 'URGENT';
  distanceMeters: number;
  estimatedDuration: string;
  status: 'SCHEDULED' | 'IN_PROGRESS';
  isVerified?: boolean;
  verifiedAt?: string;
  verificationDistanceMeters?: number;
  liveLatitude?: number;
  liveLongitude?: number;
  liveAccuracy?: number;
  liveTimestamp?: string;
}

export interface CompletedInspectionData {
  id: string;
  facilityName: string;
  facilityCode: string;
  category: string;
  completedAt: string;
  auditScore: number;
  result: 'PASS' | 'ACTION_REQUIRED' | 'FAILED';
  inspectorNotes: string;
  violationsCount: number;
  checklistAnswers?: Array<{
    questionId: string;
    category: string;
    questionText: string;
    response: 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE';
    observationNotes?: string;
  }>;
  verificationProof?: {
    verifiedSuccessfully?: boolean;
    distanceFromFacilityMeters?: number;
    distanceMeters?: number;
    verifiedAt?: string;
  } | null;
}

export interface ReportedViolationData {
  id: string;
  facilityName: string;
  title: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'REPORTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
  reportedAt: string;
  workOrderRef?: string;
}
