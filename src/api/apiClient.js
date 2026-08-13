// ============================================
// FILE: src/api/apiClient.js
// ACTION: Replace existing file
// PURPOSE: Shared axios instance with auth + error handling
// ============================================

import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000
});

// ---- Request interceptor: attach JWT token ----
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response interceptor: normalize errors + handle 401 ----
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.error || error.message;

    console.error(`[API ${status || 'ERR'}]`, error.config?.url, '→', message);

    // If token is invalid/expired, wipe it so app can re-authenticate
    if (status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      // Optionally redirect to login (uncomment if you want hard redirect)
      // if (window.location.pathname !== '/login') window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// ---- Helper: unwrap error message for user display ----
export function extractErrorMessage(err) {
  return err?.response?.data?.error
      || err?.message
      || 'Unknown error';
}
