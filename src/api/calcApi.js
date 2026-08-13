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
   * Titan Tecton Impact — Conventional vs Titan Tecton engineering-effort comparison.
   * POST /api/calc/titan-impact
   * body: {
   *   node, areaMm2, activities, edaConventional, edaTitan, ipLicense,
   *   titanReplacesIp, ipLicenseReplacementValue, titanToolCost, contingencyPct,
   *   loadedSalaryPerYear
   * }
   * returns: { manufacturing, activities, totals, nre, savings }
   */
  async titanImpact({
    node, areaMm2, activities, edaConventional, edaTitan,
    ipLicense, titanReplacesIp, ipLicenseReplacementValue, titanToolCost, contingencyPct,
    loadedSalaryPerYear
  }) {
    const res = await apiClient.post('/calc/titan-impact', {
      node, areaMm2, activities, edaConventional, edaTitan,
      ipLicense, titanReplacesIp, ipLicenseReplacementValue, titanToolCost, contingencyPct,
      loadedSalaryPerYear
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
