// ============================================
// FILE: src/api/projectApi.js
// ACTION: Replace existing file
// PURPOSE: Project CRUD endpoints
// ============================================

import { apiClient } from './apiClient';

export const projectApi = {
  /**
   * Create a new project.
   * POST /api/projects
   * body: { meta: { name, tags?, description? } }
   */
  async create({ meta }) {
    const res = await apiClient.post('/projects', { meta });
    return res.data;
  },

  /**
   * Get one project by ID.
   * GET /api/projects/:id
   */
  async get(id) {
    const res = await apiClient.get(`/projects/${id}`);
    return res.data;
  },

  /**
   * List all projects for the current user.
   * GET /api/projects
   */
  async list() {
    const res = await apiClient.get('/projects');
    return res.data;
  },

  /**
   * Update project inputs.
   * PUT /api/projects/:id/inputs
   * body: { node, areaMm2, category, volume, teamSize, region, designMonths, packageType, sellingPrice, cellLibraryMode }
   */
  async updateInputs(id, inputs) {
    const res = await apiClient.put(`/projects/${id}/inputs`, inputs);
    return res.data;
  },

  /**
   * Update project meta.
   * PUT /api/projects/:id/meta
   * body: { name?, tags?, description? }
   */
  async updateMeta(id, meta) {
    const res = await apiClient.put(`/projects/${id}/meta`, meta);
    return res.data;
  },

  /**
   * Delete a project.
   * DELETE /api/projects/:id
   */
  async remove(id) {
    const res = await apiClient.delete(`/projects/${id}`);
    return res.data;
  }
};
