/**
 * NIRIKSHAN - Admin API Client
 * File: admin-frontend/src/services/api.client.ts
 * Manages HTTP communication with the Fastify REST Gateway, token injection, and error handling.
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://sih-yz1x.onrender.com/api/v1';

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

  static async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ success: boolean; data?: T; error?: string; count?: number; total?: number }> {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      let json: any = {};
      try {
        json = await response.json();
      } catch (_) {
        json = { error: `Server error (${response.status})` };
      }

      if (!response.ok) {
        return {
          success: false,
          error: json.error || `HTTP ${response.status}: Request failed`,
        };
      }

      return json;
    } catch (err: any) {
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
