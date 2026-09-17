import { API_CONFIG, getAuthToken } from '../config/api.config';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  message?: string;
  error?: string;
  token?: string;
  officer?: any;
}

/**
 * Standardized HTTP API Client
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  const token = await getAuthToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    let json: any = {};
    try {
      json = await response.json();
    } catch (_) {
      json = { error: `Server error (${response.status})` };
    }

    if (!response.ok) {
      return {
        success: false,
        error: json.error || `Server responded with status ${response.status}`,
      };
    }

    return json;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      return {
        success: false,
        error: 'Network timeout: NIRIKSHAN server took too long to respond.',
      };
    }
    return {
      success: false,
      error: error.message || 'Unable to connect to NIRIKSHAN backend service.',
    };
  }
}
