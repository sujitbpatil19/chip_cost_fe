'use client';

import { useSelector } from 'react-redux';
import { formatMoney, formatCount } from '@/lib/format';
import styles from './ResultsTab.module.scss';

export default function ResultsTab() {
  const results = useSelector(s => s.results.outputs);
  const inputs = useSelector(s => s.project.inputs);
  const loading = useSelector(s => s.results.loading);

  if (loading && !results) {
    return <div className={styles.loading}>Calculating results...</div>;
  }

  if (!results) {
    return <div className={styles.empty}>No results yet. Adjust inputs to see cost estimates.</div>;
  }

  const nreBreakdown = results.nreBreakdown || {};
  const totalNRE = results.nre;
  const cellLibrary = results.cellLibrary;
  const cellLibraryMode = results.cellLibraryMode || 'standard';

  const nreItems = [
    { label: 'Mask set', value: nreBreakdown.mask, pct: nreBreakdown.mask / totalNRE },
    { label: 'Design labor', value: nreBreakdown.designLabor, pct: nreBreakdown.designLabor / totalNRE },
    { label: 'Verification labor', value: nreBreakdown.verifLabor, pct: nreBreakdown.verifLabor / totalNRE },
    { label: 'IP licensing', value: nreBreakdown.ipLicense, pct: nreBreakdown.ipLicense / totalNRE },
    { label: 'EDA tools', value: nreBreakdown.edaCost, pct: nreBreakdown.edaCost / totalNRE },
    { label: 'Foundry fees', value: nreBreakdown.foundryFees, pct: nreBreakdown.foundryFees / totalNRE },
    { label: 'Contingency', value: nreBreakdown.contingency, pct: nreBreakdown.contingency / totalNRE }
  ].filter(item => item.value != null);

  return (
    <div className={styles.container}>

      {/* Project summary line */}
      <div className={styles.summaryLine}>
        <span>Project:</span>
        <strong>{inputs.node}</strong> · <strong>{inputs.areaMm2} mm²</strong> ·
        <strong> {formatCount(inputs.volume)} units</strong> ·
        <strong> {inputs.teamSize} engineers</strong>
      </div>

      {/* Summary tiles */}
      <div className={styles.tiles}>
        <div className={styles.tile}>
          <div className={styles.tileLabel}>Total Project Cost</div>
          <div className={styles.tileValue}>{formatMoney(results.totalCost)}</div>
          <div className={styles.tileSub}>NRE: {formatMoney(totalNRE)}</div>
        </div>
        <div className={styles.tile}>
          <div className={styles.tileLabel}>Cost per Die</div>
          <div className={styles.tileValue}>{formatMoney(results.cpgdFull)}</div>
          <div className={styles.tileSub}>fully loaded</div>
        </div>
        <div className={styles.tile}>
          <div className={styles.tileLabel}>Timeline</div>
          <div className={styles.tileValue}>
            {results.timelineMonths?.low}–{results.timelineMonths?.high} mo
          </div>
          <div className={styles.tileSub}>to first silicon</div>
        </div>
        <div className={styles.tile}>
          <div className={styles.tileLabel}>Break-Even</div>
          <div className={styles.tileValue}>
            {isFinite(results.breakEvenVolume) ? formatCount(results.breakEvenVolume) : 'N/A'}
          </div>
          <div className={styles.tileSub}>
            {isFinite(results.breakEvenVolume) ? `units at $${inputs.sellingPrice}` : 'not profitable at target price'}
          </div>
        </div>
      </div>

      {/* Titan Tecton (Cell Library) design + verification cost toggle */}
      {cellLibrary && (
        <div className={styles.panel}>
          <div className={styles.panelHeader}>🧩 Titan Tecton — Design &amp; Verification Savings</div>
          <div className={styles.panelBody}>
            <div className={styles.cellLibraryActiveLine}>
              Active selection:{' '}
              <strong>
                {cellLibraryMode === 'optimized' ? 'Titan Tecton (Optimized)' : 'Standard (Manual)'}
              </strong>
            </div>
            <div className={styles.cellLibraryGrid}>
              <div className={styles.clCard}>
                <div className={styles.clCardLabel}>Design + Verification Cost</div>
                <div className={styles.clRow}>
                  <span>Before (Standard)</span>
                  <span className={styles.mono}>{formatMoney(cellLibrary.designCost.before)}</span>
                </div>
                <div className={styles.clRow}>
                  <span>After (Titan Tecton)</span>
                  <span className={`${styles.mono} ${styles.clWin}`}>{formatMoney(cellLibrary.designCost.after)}</span>
                </div>
                <div className={`${styles.clRow} ${styles.clTotal}`}>
                  <span>Savings</span>
                  <span className={`${styles.mono} ${styles.clWin}`}>
                    {formatMoney(cellLibrary.designCost.savings)} ({cellLibrary.designCost.savingsPct.toFixed(0)}%)
                  </span>
                </div>
              </div>
              <div className={styles.clCard}>
                <div className={styles.clCardLabel}>Total Bill</div>
                <div className={styles.clRow}>
                  <span>Before (Standard)</span>
                  <span className={styles.mono}>{formatMoney(cellLibrary.totalBill.before)}</span>
                </div>
                <div className={styles.clRow}>
                  <span>After (Titan Tecton)</span>
                  <span className={`${styles.mono} ${styles.clWin}`}>{formatMoney(cellLibrary.totalBill.after)}</span>
                </div>
                <div className={`${styles.clRow} ${styles.clTotal}`}>
                  <span>Savings</span>
                  <span className={`${styles.mono} ${styles.clWin}`}>
                    {formatMoney(cellLibrary.totalBill.savings)} ({cellLibrary.totalBill.savingsPct.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.clNote}>
              Titan Tecton generates LVS/DRC-clean layouts, so the flat 75% reduction applies to design
              labor + verification labor combined. Fabrication, yield-driven manufacturing cost, packaging,
              and test are unchanged. EDA licenses, IP license, mask, foundry fees, and contingency are also
              unchanged — those are unrelated to the cell library.
            </div>
          </div>
        </div>
      )}

      {/* NRE breakdown */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>💰 NRE Breakdown</div>
        <div className={styles.panelBody}>
          <table className={styles.breakdownTable}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>% of NRE</th>
                <th>Bar</th>
              </tr>
            </thead>
            <tbody>
              {nreItems.map((item, i) => (
                <tr key={i}>
                  <td>{item.label}</td>
                  <td className={styles.mono}>{formatMoney(item.value)}</td>
                  <td className={styles.mono}>{(item.pct * 100).toFixed(1)}%</td>
                  <td className={styles.barCell}>
                    <div className={styles.bar}>
                      <div className={styles.barFill} style={{ width: `${item.pct * 100}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total NRE</td>
                <td className={styles.mono}>{formatMoney(totalNRE)}</td>
                <td>100%</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Manufacturing metrics */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🏭 Manufacturing Metrics</div>
        <div className={styles.panelBody}>
          <div className={styles.metricsGrid}>
            <MetricCard label="Dies per 300mm wafer" value={formatCount(results.diesPerWafer)} />
            <MetricCard label="Yield" value={`${(results.yield * 100).toFixed(1)}%`} />
            <MetricCard label="Cost per good die" value={formatMoney(results.cpgd)} />
            <MetricCard label="Fully-loaded cost/die" value={formatMoney(results.cpgdFull)} />
          </div>
        </div>
      </div>

    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className={styles.metricCard}>
      <div className={styles.metricLabel}>{label}</div>
      <div className={styles.metricValue}>{value}</div>
    </div>
  );
}
