import { ApiClient, API_BASE_URL } from '../services/api.client';

export const setSession = (token: string, user: any) => {
  if (token) {
    ApiClient.setToken(token);
  }
  if (user) {
    localStorage.setItem('nirikshan_admin_user', JSON.stringify(user));
  }
};

export const api = async (endpoint: string, options: RequestInit = {}) => {
  return ApiClient.request(endpoint, options);
};

export { API_BASE_URL };
