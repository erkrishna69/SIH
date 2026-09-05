export type Role = 'OFFICER' | 'INSPECTOR' | 'SUPERVISOR' | 'ADMIN' | 'SUPER_ADMIN';
export type DutyStatus = 'ON_DUTY' | 'OFF_DUTY' | 'LEAVE';
export type ConnectionStatus = 'ONLINE' | 'AWAY' | 'OFFLINE';
export type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type InspectionStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'FLAGGED';
export type FacilityCategory =
  | 'HOSPITAL'
  | 'SCHOOL'
  | 'FOOD_OUTLET'
  | 'CONSTRUCTION'
  | 'MUNICIPAL'
  | 'COMMERCIAL'
  | 'DE_ADDICTION'
  | 'OLD_AGE_HOME'
  | 'HOSTEL'
  | (string & {});
export type ViolationSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ViolationStatus = 'REPORTED' | 'PENDING' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'VERIFIED' | 'CLOSED';

export interface OfficerAvatar {
  url?: string | null;
  publicId?: string | null;
}

export interface Officer {
  id: string;
  officerId: string;
  name: string;
  email: string;
  badgeNumber: string;
  jurisdictionZone: string;
  role: Role;
  dutyStatus: DutyStatus;
  connectionStatus: ConnectionStatus;
  lastSeenAt: string;
  activeTasksCount: number;
  avatar?: OfficerAvatar | null;
  isActive?: boolean;
  deactivatedAt?: string | null;
}

export interface CreateOfficerInput {
  name: string;
  email: string;
  badgeNumber: string;
  jurisdictionZone: string;
  role: Role;
  pin: string;
  staffId?: string;
  avatar?: OfficerAvatar;
}

export interface UpdateOfficerInput {
  name?: string;
  email?: string;
  badgeNumber?: string;
  jurisdictionZone?: string;
  role?: Role;
}

export interface Facility {
  _id: string;
  facilityCode: string;
  name: string;
  category: FacilityCategory;
  address: string;
  jurisdictionZone: string;
  location: {
    type: string;
    coordinates: [number, number]; // [lng, lat]
  };
  radiusMeters: number;
  contactPerson?: {
    name: string;
    phone: string;
    designation: string;
  };
  isActive: boolean;
}

export interface ChecklistAnswer {
  questionId: string;
  category: string;
  questionText: string;
  response: 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE';
  observationNotes?: string;
  photoEvidenceUrls?: string[];
}

export interface VerificationProof {
  verifiedSuccessfully?: boolean;
  verifiedAt?: string;
  method?: string;
  qrFacilityCode?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    timestamp?: string;
  };
  distanceFromFacilityMeters?: number;
}

export interface Inspection {
  _id: string;
  inspectionId?: string;
  facility: Facility;
  inspector: Officer;
  assignedBy?: {
    name: string;
    officerId: string;
  };
  scheduledDate: string;
  priority: Priority;
  status: InspectionStatus;
  notes?: string;
  overallScore?: number;
  completedAt?: string;
  cancellationReason?: string;
  checklistAnswers?: ChecklistAnswer[];
  verificationProof?: VerificationProof;
}

export interface Violation {
  id: string;
  violationCode: string;
  facilityName: string;
  facilityCode: string;
  facilityAddress?: string;
  title: string;
  description: string;
  category: string;
  severity: ViolationSeverity;
  status: ViolationStatus;
  reportedBy: string;
  reportedAt: string;
  workOrderRef?: string;
}

export interface AuditLog {
  _id: string;
  actorOfficerId: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  details: Record<string, any>;
  createdAt: string;
}

export interface OverviewKpiData {
  kpis: {
    totalFacilities: number;
    activeTodayCount: number;
    completedTotalCount: number;
    criticalHazardsCount: number;
    onlineOfficersCount: number;
  };
  recentActivity: AuditLog[];
  serverTime: string;
}
