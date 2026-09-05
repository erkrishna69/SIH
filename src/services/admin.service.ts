import { ApiClient } from './api.client';
import {
  OverviewKpiData,
  Officer,
  AuditLog,
  Inspection,
  Facility,
  Violation,
  Priority,
  FacilityCategory,
  ViolationStatus,
} from '../types/admin.types';

export class AdminService {
  /**
   * Authenticate administrator
   */
  static async loginAdmin(officerId: string = 'ADMIN-2026-001', pin: string = '123456') {
    const res: any = await ApiClient.post('/auth/login', {
      officerId,
      pin,
    });

    const token = res.token || res.data?.token;
    if (res.success && token) {
      ApiClient.setToken(token);
      return { success: true, officer: res.officer || res.data?.officer };
    }
    return { success: false, error: res.error || 'Authentication failed' };
  }

  /**
   * Retrieve executive command center overview
   */
  static async getOverview() {
    return ApiClient.get<OverviewKpiData>('/admin/overview');
  }

  /**
   * Retrieve officer directory with active task counts
   */
  static async getOfficers(includeDeactivated: boolean = true) {
    return ApiClient.get<Officer[]>('/admin/officers', { includeDeactivated });
  }

  /**
   * Register a new field officer
   */
  static async createOfficer(data: {
    name: string;
    email: string;
    badgeNumber: string;
    jurisdictionZone: string;
    role: string;
    pin: string;
    staffId?: string;
  }) {
    return ApiClient.post<Officer>('/admin/officers', data);
  }

  /**
   * Retrieve specific officer details
   */
  static async getOfficer(id: string) {
    return ApiClient.get<Officer>(`/admin/officers/${id}`);
  }

  /**
   * Update officer profile details
   */
  static async updateOfficer(id: string, data: {
    name?: string;
    email?: string;
    badgeNumber?: string;
    jurisdictionZone?: string;
    role?: string;
  }) {
    return ApiClient.put<Officer>(`/admin/officers/${id}`, data);
  }

  /**
   * Upload officer profile photo to Cloudinary
   */
  static async uploadOfficerPhoto(id: string, imageData: string) {
    return ApiClient.post<{ officer: Officer; avatar: { url: string; publicId: string } }>(
      `/admin/officers/${id}/photo`,
      { imageData }
    );
  }

  /**
   * Deactivate officer account
   */
  static async deactivateOfficer(id: string, reason?: string) {
    return ApiClient.post<{ officer: Officer; message: string }>(
      `/admin/officers/${id}/deactivate`,
      { reason }
    );
  }

  /**
   * Reactivate officer account
   */
  static async reactivateOfficer(id: string) {
    return ApiClient.post<{ officer: Officer; message: string }>(
      `/admin/officers/${id}/reactivate`
    );
  }

  /**
   * Reset officer temporary PIN
   */
  static async resetOfficerPin(id: string, newPin: string) {
    return ApiClient.post<{ message: string }>(
      `/admin/officers/${id}/reset-pin`,
      { newPin }
    );
  }

  /**
   * Retrieve paginated security audit trail
   */
  static async getAuditLogs(action?: string) {
    return ApiClient.get<AuditLog[]>('/admin/audit-logs', { action });
  }

  /**
   * Retrieve inspections list
   */
  static async getInspections(filters?: { status?: string; priority?: string }) {
    return ApiClient.get<Inspection[]>('/inspections', filters);
  }

  /**
   * Assign an inspection duty to a field officer
   */
  static async assignInspection(data: {
    facilityId: string;
    inspectorId: string;
    scheduledDate: string;
    priority: Priority;
    notes?: string;
  }) {
    return ApiClient.post<Inspection>('/inspections', data);
  }

  /**
   * Cancel an existing inspection
   */
  static async cancelInspection(id: string, reason: string) {
    return ApiClient.post(`/inspections/${id}/cancel`, { reason });
  }

  /**
   * Retrieve facilities directory
   */
  static async getFacilities(filters?: { category?: string; search?: string }) {
    return ApiClient.get<Facility[]>('/facilities', filters);
  }

  /**
   * Retrieve facility categories (default + custom)
   */
  static async getCategories() {
    return ApiClient.get<string[]>('/facilities/categories');
  }

  /**
   * Register a new facility premises
   */
  static async createFacility(data: {
    facilityCode: string;
    name: string;
    category: FacilityCategory;
    address: string;
    coordinates: [number, number];
    radiusMeters?: number;
    jurisdictionZone?: string;
  }) {
    return ApiClient.post<Facility>('/facilities', data);
  }

  /**
   * Retrieve reported safety violations
   */
  static async getViolations(filters?: { severity?: string; status?: string }) {
    return ApiClient.get<Violation[]>('/issues', filters);
  }

  /**
   * Update violation remediation status
   */
  static async updateViolationStatus(id: string, status: ViolationStatus, repairNotes?: string) {
    return ApiClient.patch(`/issues/${id}/status`, { status, repairNotes });
  }
}
