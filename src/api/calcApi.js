// ============================================
// FILE: src/api/calcApi.js
// ACTION: Replace existing file
// PURPOSE: Cost calculation endpoints
// ============================================

import { apiClient } from './apiClient';

export const calcApi = {
  /**
   * Full cost calculation.
   * POST /api/calc
   * body: {
   *   node, areaMm2, category, volume, teamSize,
   *   region, designMonths, packageType, sellingPrice
   * }
   * returns: {
   *   outputs: {
   *     nre, nreBreakdown, diesPerWafer, yield,
   *     cpgd, cpgdFull, totalCost, costCurve,
   *     breakEvenVolume, timelineMonths
   *   },
   *   dataSources: {...}
   * }
   */
  async compute(inputs) {
    const res = await apiClient.post('/calc', inputs);
    return res.data;
  },

  /**
   * Cell Library Impact — strategic comparison.
   * POST /api/calc/cell-library-impact
   * body: { areaMm2, node, volume, aiAreaFactor }
   * returns: { impact: {...}, compound: [...] }
   */
  async cellLibraryImpact({ areaMm2, node, volume, aiAreaFactor }) {
    const res = await apiClient.post('/calc/cell-library-impact', {
      areaMm2, node, volume, aiAreaFactor
    });
    return res.data;
  },

  /**
   * Available tech nodes (for dropdowns).
   * GET /api/calc/nodes
   */
  async nodes() {
    const res = await apiClient.get('/calc/nodes');
    return res.data;
  },

  /**
   * Cost data tables + sources for transparency panel.
   * GET /api/calc/data-tables
   */
  async dataTables() {
    const res = await apiClient.get('/calc/data-tables');
    return res.data;
  }
};
