import { fetchApi } from '../api';

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface AuthResponse {
  user: UserResponse;
  token: string;
}

export const authApi = {
  login: async (credentials: Record<string, string>): Promise<AuthResponse> => {
    return fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  getCurrentUser: async (): Promise<UserResponse> => {
    return fetchApi('/auth/me');
  },

  logout: async () => {
    return fetchApi('/auth/logout', { method: 'POST' }).catch(() => {});
  }
};
