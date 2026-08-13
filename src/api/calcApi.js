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
   *   region, designMonths, packageType, sellingPrice,
   *   cellLibraryMode // 'standard' | 'optimized' (Titan Tecton) — flat 75% design+verification labor reduction
   * }
   * returns: {
   *   outputs: {
   *     nre, nreBreakdown, diesPerWafer, yield,
   *     cpgd, cpgdFull, totalCost, costCurve,
   *     breakEvenVolume, timelineMonths,
   *     cellLibraryMode, cellLibrary: { designCost: {before,after,savings,savingsPct}, totalBill: {...} }
   *   },
   *   dataSources: {...}
   * }
   */
  async compute(inputs) {
    const res = await apiClient.post('/calc', inputs);
    return res.data;
  },

  /**
   * Titan Tecton Impact — Standard (Manual) vs Our Cell Library (Titan
   * Tecton, Optimized). Manufacturing (die area, dies/wafer, yield, cost
   * per good die) is identical on both sides — only design + verification
   * cost (flat 75% reduction, since Titan Tecton generates LVS/DRC-clean
   * layouts) and the totals derived from it differ. EDA licenses and IP
   * license are unaffected.
   * POST /api/calc/cell-library-impact
   * body: { node, areaMm2, category, volume, teamSize, region, designMonths, packageType, sellingPrice, cellLibraryMode }
   * returns: {
   *   impact: {
   *     mode, manufacturing: { areaMm2, diesPerWafer, yield, costPerGoodDie, cpgdFull },
   *     designCost: { before, after, savings, savingsPct },
   *     totalBill: { before, after, savings, savingsPct }
   *   },
   *   compound: [{ volume, totalBillStandard, totalBillOptimized, savings, savingsPct }, ...]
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
