import {
  InspectionTaskData,
  CompletedInspectionData,
  ReportedViolationData,
} from '../types/inspection.types';
import { apiFetch } from './api.client';

export interface DashboardMetrics {
  assignedCount: number;
  completedCount: number;
  violationsCount: number;
  urgentAlertsCount: number;
}

export interface PresenceVerifyResult {
  success: boolean;
  message?: string;
  data?: {
    facilityCode: string;
    facilityName: string;
    distanceMeters: number;
    geofenceRadius: number;
    verifiedAt: string;
    tamperProof: boolean;
  };
  error?: string;
}

export interface CctvCameraItem {
  cameraId: string;
  locationName: string;
  status: 'ONLINE' | 'OFFLINE' | 'UNSTABLE' | 'MAINTENANCE';
  streamProtocol: string;
  lastHeartbeat?: string;
}

export interface CctvCatalogResult {
  success: boolean;
  facilityId: string;
  totalCameras: number;
  onlineCount: number;
  cameras: CctvCameraItem[];
}

export interface CctvSessionResult {
  success: boolean;
  sessionToken?: string;
  expiresInSeconds?: number;
  streamUrl?: string;
  cameraDetails?: {
    cameraId: string;
    locationName: string;
    status: string;
  };
  error?: string;
  message?: string;
}

export interface CctvEvidenceResult {
  success: boolean;
  message?: string;
  evidence?: {
    evidenceId: string;
    inspectionId: string;
    facilityId: string;
    cameraId: string;
    locationName: string;
    capturedBy: string;
    capturedAt: string;
    presenceVerified: boolean;
    sha256Hash: string;
    status: string;
  };
}

/**
 * Fetch camera health catalog for a facility
 */
export const getFacilityCameras = async (facilityId: string): Promise<CctvCatalogResult | null> => {
  try {
    const res = await apiFetch<CctvCatalogResult>(`/cctv/facilities/${facilityId}/cameras`);
    return res.data || null;
  } catch (error) {
    console.error('Error fetching facility cameras:', error);
    return null;
  }
};

/**
 * Request Ephemeral Stream Session (Verifies Physical Presence)
 */
export const createCctvSession = async (
  cameraId: string,
  facilityId: string,
  inspectionId?: string
): Promise<CctvSessionResult> => {
  try {
    const res = await apiFetch<CctvSessionResult>(`/cctv/cameras/${cameraId}/session`, {
      method: 'POST',
      body: JSON.stringify({ facilityId, inspectionId }),
    });
    return res.data || { success: false, error: res.error || 'Failed to create CCTV session' };
  } catch (error: any) {
    return { success: false, error: error.message || 'Stream session request failed' };
  }
};

/**
 * Register Cryptographic SHA-256 Evidence Snapshot
 */
export const registerCctvEvidence = async (
  cameraId: string,
  facilityId: string,
  inspectionId: string,
  locationName: string
): Promise<CctvEvidenceResult> => {
  try {
    const res = await apiFetch<CctvEvidenceResult>(`/cctv/cameras/${cameraId}/evidence`, {
      method: 'POST',
      body: JSON.stringify({ facilityId, inspectionId, locationName }),
    });
    return res.data || { success: false };
  } catch (error) {
    return { success: false };
  }
};

/**
 * GET /api/v1/inspections/assigned
 * Fetches real active tasks assigned to the logged-in officer from MongoDB Atlas
 */
export const getAssignedTasks = async (lat?: number, lng?: number): Promise<InspectionTaskData[]> => {
  try {
    const query = lat && lng ? `?lat=${lat}&lng=${lng}` : '';
    const res = await apiFetch<InspectionTaskData[]>(`/inspections/assigned${query}`);

    if (res.success && res.data) {
      return res.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching assigned tasks from live API:', error);
    return [];
  }
};

/**
 * GET /api/v1/inspections/completed
 * Fetches real completed inspection audits from MongoDB Atlas
 */
export const getCompletedInspections = async (): Promise<CompletedInspectionData[]> => {
  try {
    const res = await apiFetch<CompletedInspectionData[]>('/inspections/completed');

    if (res.success && res.data) {
      return res.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching completed inspections from live API:', error);
    return [];
  }
};

/**
 * GET /api/v1/issues
 * Fetches real safety violations and hazards from MongoDB Atlas
 */
export const getReportedViolations = async (): Promise<ReportedViolationData[]> => {
  try {
    const res = await apiFetch<ReportedViolationData[]>('/issues');

    if (res.success && res.data) {
      return res.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching violations from live API:', error);
    return [];
  }
};

/**
 * GET /api/v1/dashboard/stats
 * Fetches real-time aggregated metrics from MongoDB Atlas
 */
export const getDashboardMetrics = async (): Promise<DashboardMetrics> => {
  try {
    const res = await apiFetch<DashboardMetrics>('/dashboard/stats');

    if (res.success && res.data) {
      return res.data;
    }
    return {
      assignedCount: 0,
      completedCount: 0,
      violationsCount: 0,
      urgentAlertsCount: 0,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats from live API:', error);
    return {
      assignedCount: 0,
      completedCount: 0,
      violationsCount: 0,
      urgentAlertsCount: 0,
    };
  }
};

/**
 * POST /api/v1/inspections/verify-presence
 * Cryptographically verifies physical presence and GPS geofence on server
 */
export const verifyPresenceOnServer = async (
  facilityCode: string,
  scannedQR: string,
  officerLatitude: number,
  officerLongitude: number,
  accuracy?: number,
  clientTimestamp?: string
): Promise<PresenceVerifyResult> => {
  try {
    let cleanCode = facilityCode;
    if (cleanCode && cleanCode.startsWith('NIRIKSHAN:')) {
      const parts = cleanCode.split(':');
      cleanCode = parts[1] ? parts[1].trim() : cleanCode;
    }

    const res = await apiFetch<any>('/inspections/verify-presence', {
      method: 'POST',
      body: JSON.stringify({
        facilityCode: cleanCode,
        scannedQR,
        officerLatitude,
        officerLongitude,
        accuracy,
        clientTimestamp: clientTimestamp || new Date().toISOString(),
      }),
    });

    if (res.success && res.data) {
      return {
        success: true,
        message: res.message,
        data: res.data,
      };
    }

    return {
      success: false,
      error: res.error || 'Presence verification rejected by server.',
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Error communicating with verification service.',
    };
  }
};

/**
 * Helper: Client-side proximity check
 */
export const isWithinGeofence = (distanceMeters: number, geofenceRadius: number): boolean => {
  return distanceMeters <= geofenceRadius;
};

export interface ChecklistAnswerPayload {
  questionId: string;
  category: string;
  questionText: string;
  response: 'PASS' | 'FAIL' | 'NEEDS_ATTENTION' | 'NOT_APPLICABLE';
  observationNotes?: string;
  photoEvidenceUrls?: string[];
}

export interface SubmitAuditResult {
  success: boolean;
  message?: string;
  data?: {
    inspectionId: string;
    facilityName: string;
    facilityCode: string;
    overallScore: number;
    result: 'PASS' | 'ACTION_REQUIRED';
    violationsCount: number;
    completedAt: string;
  };
  error?: string;
}

/**
 * POST /api/v1/inspections/:id/submit
 * Submits the official field audit report with checklist answers to MongoDB Atlas
 */
export const submitInspectionAudit = async (
  inspectionId: string,
  facilityCode: string,
  checklistAnswers: ChecklistAnswerPayload[],
  overallScore: number,
  inspectorNotes?: string
): Promise<SubmitAuditResult> => {
  try {
    let cleanCode = facilityCode;
    if (cleanCode && cleanCode.startsWith('NIRIKSHAN:')) {
      cleanCode = cleanCode.split(':')[1] || cleanCode;
    }

    const res = await apiFetch<any>(`/inspections/${inspectionId}/submit`, {
      method: 'POST',
      body: JSON.stringify({
        inspectionId,
        facilityCode: cleanCode,
        checklistAnswers,
        overallScore,
        inspectorNotes: inspectorNotes || '',
      }),
    });

    if (res.success && res.data) {
      return {
        success: true,
        message: res.message,
        data: res.data,
      };
    }

    return {
      success: false,
      error: res.error || 'Failed to submit inspection audit report.',
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error communicating with submission service.',
    };
  }
};

/**
 * POST /api/v1/facilities/:code/sync-coords
 * Calibrates facility location to live device GPS
 */
export const syncFacilityLocation = async (
  facilityCode: string,
  latitude: number,
  longitude: number
): Promise<{ success: boolean; error?: string }> => {
  try {
    let cleanCode = facilityCode;
    if (cleanCode && cleanCode.startsWith('NIRIKSHAN:')) {
      cleanCode = cleanCode.split(':')[1] || cleanCode;
    }

    const res = await apiFetch<any>(`/facilities/${cleanCode}/sync-coords`, {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude }),
    });

    if (res.success) {
      return { success: true };
    }
    return { success: false, error: res.error || 'Failed to calibrate location.' };
  } catch (err: any) {
    return { success: false, error: err.message || 'Location sync failed.' };
  }
};
