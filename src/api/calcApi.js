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
   *   node, areaMm2, category, volume, packageType, sellingPrice,
   *   cellLibraryMode, // 'standard' | 'optimized' — which side (Conventional vs Titan Tecton) drives the totals
   *   titanTecton: { loadedSalaryPerYear, activities, layoutGeneration, eda, ip, contingencyPct, titanToolLicenseCost }
   * }
   * returns: {
   *   outputs: {
   *     nre, nreBreakdown: { mask, designVerifLabor, edaCost, ipLicense, foundryFees, contingency, titanToolLicenseCost },
   *     diesPerWafer, yield, cpgd, cpgdFull, totalCost, costCurve,
   *     breakEvenVolume, timelineMonths, cellLibraryMode
   *   },
   *   dataSources: {...}
   * }
   */
  async compute(inputs) {
    const res = await apiClient.post('/calc', inputs);
    return res.data;
  },

  /**
   * Titan Tecton Impact — Conventional (Manual) vs Titan Tecton (Optimized).
   * Manufacturing (die area, dies/wafer, yield, cost per good die) is
   * identical on both sides. Everything else — the activity-level
   * engineering effort table, the Layout Generation throughput model,
   * design/verification labor, EDA, IP license, and NRE totals — is
   * computed independently for each side from the `titanTecton` inputs.
   * POST /api/calc/cell-library-impact
   * body: same shape as compute()'s body
   * returns: {
   *   impact: {
   *     mode, manufacturing: { areaMm2, diesPerWafer, yield, costPerGoodDie, cpgdFull },
   *     activityRows: [{ key, label, unit, editable, convTeam, convDuration, titanTeam, titanDuration, speedup }, ...],
   *     layoutGeneration: { conv: {team,hours,ratePerEngHr}, titan: {team,hours,rate}, speedup },
   *     designEffort: { engineerMonths, durationMonths, laborCost } (each {conventional,titan,improvement}),
   *     eda: { seatsMonths: {conventional,titan}, cost: {conventional,titan,improvement} },
   *     ip: { conventional, titan, unchanged },
   *     titanToolLicenseCost, contingency: {conventional,titan}, nre: {conventional,titan}
   *   },
   *   compound: [{ volume, totalBillConventional, totalBillTitan, savings, savingsPct }, ...]
   * }
   */
  async cellLibraryImpact(inputs) {
    const res = await apiClient.post('/calc/cell-library-impact', inputs);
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
