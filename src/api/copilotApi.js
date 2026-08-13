// ============================================
// FILE: src/api/copilotApi.js
// ACTION: Replace existing file
// PURPOSE: AI Copilot endpoints
// ============================================

import { apiClient } from './apiClient';

export const copilotApi = {
  /**
   * Send a chat query to the AI Copilot (RAG + LLM).
   * POST /api/copilot/query
   * body: { query, projectState, results, projectId? }
   * returns: { response: string, sources: [{ title, url }] }
   */
  async query({ query, projectState, results, projectId }) {
    const res = await apiClient.post('/copilot/query', {
      query, projectState, results, projectId
    });
    return res.data;
  },

  /**
   * Rule-based proactive insights (fast, deterministic).
   * POST /api/copilot/insights
   * body: { inputs, results }
   * returns: { insights: [{ type, title, message }] }
   */
  async insights({ inputs, results }) {
    const res = await apiClient.post('/copilot/insights', { inputs, results });
    return res.data;
  },

  /**
   * Load chat history for a project.
   * GET /api/copilot/history/:projectId
   * returns: { messages: [{ role, content, sources, timestamp }] }
   */
  async history(projectId) {
    const res = await apiClient.get(`/copilot/history/${projectId}`);
    return res.data;
  }
};
