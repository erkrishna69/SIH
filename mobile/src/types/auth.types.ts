export type OfficerRole = 'INSPECTOR' | 'SUPERVISOR' | 'ADMIN';

export interface OfficerProfile {
  id: string;
  officerId: string;
  name: string;
  email: string;
  badgeNumber: string;
  jurisdictionZone: string;
  role: OfficerRole;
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
