/**
 * NIRIKSHAN — Admin API Client
 * Manages HTTP communication with retry logic, token injection,
 * 401 auto-logout, request timeouts, and AbortController support.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
const MAX_RETRIES = 3;
const REQUEST_TIMEOUT_MS = 15000;
const RETRY_BASE_DELAY_MS = 1000;

type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
  total?: number;
  token?: string;
  officer?: any;
};

// Listeners for auth-failure events (401)
type AuthFailureListener = () => void;
const authFailureListeners: Set<AuthFailureListener> = new Set();

export class ApiClient {
  private static token: string | null = localStorage.getItem('nirikshan_admin_token');

  static setToken(token: string) {
    this.token = token;
    localStorage.setItem('nirikshan_admin_token', token);
  }

  static getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('nirikshan_admin_token');
    }
    return this.token;
  }

  static clearToken() {
    this.token = null;
    localStorage.removeItem('nirikshan_admin_token');
  }

  /** Subscribe to 401 auth failure events (used by App.tsx to force logout) */
  static onAuthFailure(listener: AuthFailureListener): () => void {
    authFailureListeners.add(listener);
    return () => authFailureListeners.delete(listener);
  }

  private static notifyAuthFailure() {
    authFailureListeners.forEach((fn) => fn());
  }

  /** Sleep utility for retry backoff */
  private static sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Core request method with retry, timeout, and 401 interception.
   */
  static async request<T = any>(
    endpoint: string,
    options: RequestInit & { _retryCount?: number; signal?: AbortSignal } = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const retryCount = options._retryCount || 0;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Create timeout controller if none provided
    const controller = new AbortController();
    const externalSignal = options.signal;
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    // If external signal aborts, also abort our controller
    if (externalSignal) {
      externalSignal.addEventListener('abort', () => controller.abort());
    }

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
        json = { success: false, error: `Server error (${response.status})` };
      }

      // 401 — Token expired or invalid → auto-logout
      if (response.status === 401) {
        this.clearToken();
        this.notifyAuthFailure();
        return {
          success: false,
          error: json.error || 'Session expired. Please log in again.',
        };
      }

      // Server errors (500, 502, 503) → retry with backoff
      if (response.status >= 500 && retryCount < MAX_RETRIES) {
        const delay = RETRY_BASE_DELAY_MS * Math.pow(2, retryCount);
        await this.sleep(delay);
        return this.request<T>(endpoint, { ...options, _retryCount: retryCount + 1 });
      }

      if (!response.ok) {
        return {
          success: false,
          error: json.error || `HTTP ${response.status}: Request failed`,
        };
      }

      return json;
    } catch (err: any) {
      clearTimeout(timeoutId);

      // AbortError from timeout or external signal
      if (err.name === 'AbortError') {
        if (externalSignal?.aborted) {
          return { success: false, error: 'Request cancelled.' };
        }
        return { success: false, error: 'Request timed out. Please try again.' };
      }

      // Network errors → retry with backoff
      if (retryCount < MAX_RETRIES) {
        const delay = RETRY_BASE_DELAY_MS * Math.pow(2, retryCount);
        await this.sleep(delay);
        return this.request<T>(endpoint, { ...options, _retryCount: retryCount + 1 });
      }

      return {
        success: false,
        error: err.message || 'Network connection failed. Ensure backend server is running.',
      };
    }
  }

  static get<T = any>(endpoint: string, params?: Record<string, any>) {
    let query = '';
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          searchParams.append(k, String(v));
        }
      });
      const qs = searchParams.toString();
      if (qs) query = `?${qs}`;
    }
    return this.request<T>(`${endpoint}${query}`, { method: 'GET' });
  }

  static post<T = any>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  static put<T = any>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  static patch<T = any>(endpoint: string, body?: any) {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  static delete<T = any>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}
