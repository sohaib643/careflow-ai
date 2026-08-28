// Base API Client Configuration

const API_BASE_URL = '/api';

/**
 * A wrapper around native fetch with built-in error handling,
 * request/response interceptors, and typed responses.
 */
export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // In a real implementation, we would attach JWT tokens here
  // const token = localStorage.getItem('careflow_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    // ...(token ? { Authorization: `Bearer ${token}` } : {})
  };

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An API error occurred');
    }

    return data as T;
  } catch (error) {
    // Centralized error handling
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}
