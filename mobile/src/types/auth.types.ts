export type OfficerRole = 'INSPECTOR' | 'SUPERVISOR' | 'ADMIN';

export interface OfficerProfile {
  id: string;
  officerId: string;
  name: string;
  email: string;
  badgeNumber: string;
  jurisdictionZone: string;
  allowedJurisdictions?: string[];
  role: OfficerRole;
  dutyStatus?: string;
  connectionStatus?: string;
  lastSeenAt?: string;
  lastLoginAt?: string;
  mustChangePin?: boolean;
  isActive?: boolean;
  avatar?: {
    url?: string | null;
    publicId?: string | null;
  } | null;
}

export interface LoginCredentials {
  officerId: string;
  pin: string;
}

export interface AuthResult {
  success: boolean;
  officer?: OfficerProfile;
  token?: string;
  error?: string;
}
