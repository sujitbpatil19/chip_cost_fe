// ============================================
// FILE: src/api/authApi.js
// ACTION: Create new file
// PURPOSE: Auth endpoints (register + login)
// ============================================

import { apiClient } from './apiClient';

export const authApi = {
  /**
   * POST /api/auth/register
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{ token: string, user: { id, email } }>}
   */
  async register(email, password) {
    const res = await apiClient.post('/auth/register', { email, password });
    return res.data;
  },

  /**
   * POST /api/auth/login
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{ token: string, user: { id, email } }>}
   */
  async login(email, password) {
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data;
  }
};
