'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { setInputField, setNestedInputField } from '@/store/projectSlice';
import { calculateCellLibraryImpact } from '@/store/resultsSlice';
import { formatMoney, formatCount } from '@/lib/format';
import styles from './CellLibraryTab.module.scss';

export default function CellLibraryTab() {
  const dispatch = useDispatch();
  const inputs = useSelector(s => s.project.inputs);
  const cellImpact = useSelector(s => s.results.cellLibraryImpact);

  // Recompute whenever any input that feeds the calc changes
  useEffect(() => {
    dispatch(calculateCellLibraryImpact(inputs));
  }, [inputs, dispatch]);

  if (!cellImpact) {
    return <div className={styles.empty}>Computing impact...</div>;
  }

  const { impact, compound } = cellImpact;
  const m = impact.manufacturing;
  const isOptimized = impact.mode === 'optimized';
  const tt = inputs.titanTecton;
  const lg = tt.layoutGeneration;

  const compoundData = (compound || []).map(pt => ({
    volume: pt.volume,
    label: pt.volume >= 1e6 ? `${pt.volume / 1e6}M` : `${pt.volume / 1e3}K`,
    'Conventional': pt.totalBillConventional,
    'Titan Tecton': pt.totalBillTitan
  }));

  function selectMode(mode) {
    dispatch(setInputField({ key: 'cellLibraryMode', value: mode }));
  }

  return (
    <div className={styles.container}>

      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroBadge}>STRATEGIC ANALYSIS</div>
        <h2 className={styles.heroTitle}>Titan Tecton = Design &amp; Verification Savings</h2>
        <p className={styles.heroSub}>
          Titan Tecton, our cell library product, generates layouts that are already LVS/DRC-clean —
          replacing manual layout generation effort. Architecture, RTL Design, Integration, and Other
          Engineering are unaffected. Fabrication, yield, dies/wafer, packaging, and test stay on the
          exact same standard manufacturing method.
        </p>
        <div className={styles.heroProject}>
          Analysis: <strong>{inputs.node}</strong> · <strong>{inputs.areaMm2} mm²</strong> ·
          <strong> {formatCount(inputs.volume)} units</strong>
        </div>
      </div>

      {/* Toggle */}
      <div className={styles.toggleCard}>
        <div className={styles.toggleLabel}>Cell Library</div>
        <div className={styles.toggleButtons}>
          <button
            className={`${styles.toggleBtn} ${!isOptimized ? styles.toggleBtnActive : ''}`}
            onClick={() => selectMode('standard')}
          >
            Conventional (Manual)
          </button>
          <button
            className={`${styles.toggleBtn} ${styles.toggleBtnWin} ${isOptimized ? styles.toggleBtnActiveWin : ''}`}
            onClick={() => selectMode('optimized')}
          >
            Titan Tecton (Optimized)
          </button>
        </div>
      </div>

      {/* Side-by-side executive summary */}
      <div className={styles.comparison}>
        <div className={styles.card}>
          <div className={`${styles.cardLabel} ${styles.baseline}`}>CONVENTIONAL</div>
          <h3 className={styles.cardTitle}>Conventional (Manual)</h3>
          <Row label="Die area" value={`${m.areaMm2.toFixed(0)} mm²`} />
          <Row label="Dies per 300mm wafer" value={formatCount(m.diesPerWafer)} />
          <Row label="Yield" value={`${(m.yield * 100).toFixed(1)}%`} />
          <Row label="Cost per good die" value={formatMoney(m.costPerGoodDie)} />
          <Row label="Design + verification labor" value={formatMoney(impact.designEffort.laborCost.conventional)} />
          <Row label="Total NRE" value={formatMoney(impact.nre.conventional)} bold />
        </div>

        <div className={styles.arrow}>→</div>

        <div className={`${styles.card} ${styles.cardWin}`}>
          <div className={`${styles.cardLabel} ${styles.optimized}`}>TITAN TECTON</div>
          <h3 className={`${styles.cardTitle} ${styles.cardTitleWin}`}>Titan Tecton (Optimized) ✨</h3>
          <Row label="Die area" value={`${m.areaMm2.toFixed(0)} mm²`} />
          <Row label="Dies per 300mm wafer" value={formatCount(m.diesPerWafer)} />
          <Row label="Yield" value={`${(m.yield * 100).toFixed(1)}%`} />
          <Row label="Cost per good die" value={formatMoney(m.costPerGoodDie)} />
          <Row label="Design + verification labor" value={formatMoney(impact.designEffort.laborCost.titan)} win />
          <Row label="Total NRE" value={formatMoney(impact.nre.titan)} bold win />
        </div>
      </div>
      <div className={styles.sameNote}>
        Die area, dies/wafer, yield, and cost per good die are identical on both sides —
        the Cell Library choice never changes the standard manufacturing method. NRE above does
        not include manufacturing the {formatCount(inputs.volume)}-unit volume — see the Results tab
        for the full total project cost (NRE + volume × cost per die) on whichever side is selected.
      </div>

      {/* Mega savings */}
      <div className={styles.savingsMega}>
        <div className={styles.savingsTop}>TOTAL PROJECT SAVINGS (NRE)</div>
        <div className={styles.savingsNumber}>{formatMoney(impact.nre.conventional - impact.nre.titan)}</div>
        <div className={styles.savingsContext}>
          saved with Titan Tecton — including {formatMoney(impact.titanToolLicenseCost.total)}
          {impact.titanToolLicenseCost.licenses > 1
            ? ` for ${impact.titanToolLicenseCost.licenses} licenses (${formatMoney(impact.titanToolLicenseCost.perLicense)} each)`
            : ' for 1 license'}, added on top, never netted away
        </div>
        <div className={styles.savingsDetail}>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{impact.layoutGeneration.speedup.toFixed(0)}×</div>
            <div className={styles.sdLabel}>LAYOUT GENERATION SPEEDUP</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(impact.designEffort.laborCost.improvement)}</div>
            <div className={styles.sdLabel}>DESIGN/VERIF. LABOR SAVED</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(impact.eda.cost.improvement)}</div>
            <div className={styles.sdLabel}>EDA COST SAVED</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>0%</div>
            <div className={styles.sdLabel}>CHANGE TO YIELD / DIES-PER-WAFER</div>
          </div>
        </div>
      </div>

      {/* Activity-Level Engineering Effort */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>⚙️ Activity-Level Engineering Effort</div>
        <div className={styles.panelBody}>
          <div className={styles.tableScroll}>
            <table className={styles.activityTable}>
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Conv. Team</th>
                  <th>Conv. Duration</th>
                  <th>Titan Team</th>
                  <th>Titan Duration</th>
                  <th>Speedup</th>
                </tr>
              </thead>
              <tbody>
                {impact.activityRows.map(row => (
                  <tr key={row.key}>
                    <td>
                      <div className={styles.activityName}>{row.label}</div>
                      {!row.editable && (
                        <div className={styles.activitySub}>Computed from the cell library throughput model below ↓</div>
                      )}
                    </td>
                    {row.editable ? (
                      <>
                        <td>
                          <NumInput
                            path={['titanTecton', 'activities', row.key, 'team']}
                            value={row.convTeam}
                          />
                        </td>
                        <td>
                          <NumInput
                            path={['titanTecton', 'activities', row.key, 'months']}
                            value={row.convDuration}
                          />
                          <span className={styles.unitLabel}>months</span>
                        </td>
                        <td className={styles.mirroredCell}>{formatCount(row.titanTeam)}</td>
                        <td className={styles.mirroredCell}>{row.titanDuration} months</td>
                      </>
                    ) : (
                      <>
                        <td className={styles.computedCell}>{formatCount(row.convTeam)}</td>
                        <td className={styles.computedCell}>{formatCount(Math.round(row.convDuration))} hrs</td>
                        <td className={styles.computedCell}>{formatCount(row.titanTeam)}</td>
                        <td className={styles.computedCell}>{row.titanDuration.toFixed(1)} hrs</td>
                      </>
                    )}
                    <td>
                      <span className={`${styles.speedupBadge} ${row.speedup > 1 ? styles.speedupWin : ''}`}>
                        {row.speedup.toFixed(0)}×
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Layout Generation — Cell Library Throughput Model */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🚀 Layout Generation — Cell Library Throughput Model</div>
        <div className={styles.panelBody}>
          <p className={styles.throughputNote}>
            Titan Tecton's rate is set by your benchmark (layouts generated ÷ hours taken). Conventional
            time is derived the same way from an editable per-engineer throughput assumption — not typed
            in as a fixed duration.
          </p>
          <div className={styles.throughputGrid}>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Cell Library &amp; Project Scope</div>
              <LabeledNum label="Cells in library" path={['titanTecton', 'layoutGeneration', 'cellsInLibrary']} value={lg.cellsInLibrary} />
              <LabeledNum label="Total layouts needed" path={['titanTecton', 'layoutGeneration', 'totalLayoutsNeeded']} value={lg.totalLayoutsNeeded} />
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Titan Tecton Benchmark (per license)</div>
              <LabeledNum label="Layouts generated" path={['titanTecton', 'layoutGeneration', 'titanLayoutsGenerated']} value={lg.titanLayoutsGenerated} />
              <LabeledNum label="Hours taken" path={['titanTecton', 'layoutGeneration', 'titanHoursTaken']} value={lg.titanHoursTaken} />
              <LabeledNum label="Engineers supervising" path={['titanTecton', 'layoutGeneration', 'titanEngineers']} value={lg.titanEngineers} />
              <LabeledNum label="Licenses purchased" path={['titanTecton', 'layoutGeneration', 'licenses']} value={lg.licenses} />
              <div className={styles.tCardRate}>
                {formatCount(Math.round(impact.layoutGeneration.titan.perLicenseRate))} layouts/hr/license
                {lg.licenses > 1 && <> &times; {lg.licenses} &rarr; <strong>{formatCount(Math.round(impact.layoutGeneration.titan.rate))} layouts/hr combined</strong></>}
              </div>
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Conventional Throughput</div>
              <LabeledNum label="Layouts/engineer/day" path={['titanTecton', 'layoutGeneration', 'convLayoutsPerEngineerDay']} value={lg.convLayoutsPerEngineerDay} />
              <LabeledNum label="Team size" path={['titanTecton', 'layoutGeneration', 'convTeamSize']} value={lg.convTeamSize} />
              <div className={styles.tCardRate}>Rate: {impact.layoutGeneration.conv.ratePerEngHr.toFixed(2)} layouts/hr/eng</div>
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Result</div>
              <div className={styles.resultRow}>
                <span>Conventional time</span>
                <strong>{formatCount(Math.round(impact.layoutGeneration.conv.hours))} hrs</strong>
              </div>
              <div className={styles.resultRow}>
                <span>Titan Tecton time</span>
                <strong>{impact.layoutGeneration.titan.hours.toFixed(1)} hrs</strong>
              </div>
              <div className={styles.resultRow}>
                <span>Speedup</span>
                <strong className={styles.speedupWinText}>{impact.layoutGeneration.speedup.toFixed(0)}×</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Engineering & Productivity Impact */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📋 Engineering &amp; Productivity Impact</div>
        <div className={styles.panelBody}>
          <div className={styles.tableScroll}>
            <table className={styles.impactTable}>
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Conventional</th>
                  <th>Titan Tecton</th>
                  <th>Improvement</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Design Effort (engineer-months)</td>
                  <td className={styles.mono}>{Math.round(impact.designEffort.engineerMonths.conventional).toLocaleString()}</td>
                  <td className={styles.mono}>{impact.designEffort.engineerMonths.titan.toFixed(2)}</td>
                  <td className={`${styles.mono} ${styles.improveGood}`}>-{Math.round(impact.designEffort.engineerMonths.improvement).toLocaleString()}</td>
                </tr>
                <tr>
                  <td>Design/Verification Time (months)</td>
                  <td className={styles.mono}>{impact.designEffort.durationMonths.conventional.toFixed(1)}</td>
                  <td className={styles.mono}>{impact.designEffort.durationMonths.titan.toFixed(2)}</td>
                  <td className={`${styles.mono} ${styles.improveGood}`}>-{impact.designEffort.durationMonths.improvement.toFixed(1)}</td>
                </tr>
                <tr>
                  <td>Design/Verification Labor Cost</td>
                  <td className={styles.mono}>{formatMoney(impact.designEffort.laborCost.conventional)}</td>
                  <td className={styles.mono}>{formatMoney(impact.designEffort.laborCost.titan)}</td>
                  <td className={`${styles.mono} ${styles.improveGood}`}>{formatMoney(impact.designEffort.laborCost.improvement)}</td>
                </tr>
                <tr>
                  <td>EDA Seats × Months</td>
                  <td className={styles.mono}>{impact.eda.seatsMonths.conventional}</td>
                  <td className={styles.mono}>{impact.eda.seatsMonths.titan}</td>
                  <td className={styles.mono}>—</td>
                </tr>
                <tr>
                  <td>EDA Cost</td>
                  <td className={styles.mono}>{formatMoney(impact.eda.cost.conventional)}</td>
                  <td className={styles.mono}>{formatMoney(impact.eda.cost.titan)}</td>
                  <td className={`${styles.mono} ${styles.improveGood}`}>{formatMoney(impact.eda.cost.improvement)}</td>
                </tr>
                <tr>
                  <td>IP License</td>
                  <td className={styles.mono}>{formatMoney(impact.ip.conventional)}</td>
                  <td className={styles.mono}>{formatMoney(impact.ip.titan)}</td>
                  <td className={styles.mono}>{impact.ip.unchanged ? 'unchanged' : formatMoney(impact.ip.conventional - impact.ip.titan)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Salary, EDA, IP & Titan Tecton Cost Assumptions */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🏛️ Salary, EDA, IP &amp; Titan Tecton Cost Assumptions</div>
        <div className={styles.panelBody}>
          <div className={styles.assumptionsGrid}>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Engineer Salary</div>
              <LabeledNum label="Loaded $/engineer/yr" path={['titanTecton', 'loadedSalaryPerYear']} value={tt.loadedSalaryPerYear} />
              <div className={styles.tCardNote}>Drives every labor cost above — set it directly instead of picking a region.</div>
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Conventional EDA</div>
              <LabeledNum label="Seats" path={['titanTecton', 'eda', 'conventional', 'seats']} value={tt.eda.conventional.seats} />
              <LabeledNum label="Months" path={['titanTecton', 'eda', 'conventional', 'months']} value={tt.eda.conventional.months} />
              <LabeledNum label="$/seat/yr" path={['titanTecton', 'eda', 'ratePerSeatPerYear']} value={tt.eda.ratePerSeatPerYear} />
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Titan Tecton EDA</div>
              <LabeledNum label="Seats" path={['titanTecton', 'eda', 'titan', 'seats']} value={tt.eda.titan.seats} />
              <LabeledNum label="Months" path={['titanTecton', 'eda', 'titan', 'months']} value={tt.eda.titan.months} />
              <LabeledNum label="$/seat/yr" path={['titanTecton', 'eda', 'ratePerSeatPerYear']} value={tt.eda.ratePerSeatPerYear} />
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>IP &amp; Contingency</div>
              <LabeledNum label="IP license $" path={['titanTecton', 'ip', 'licenseAmount']} value={tt.ip.licenseAmount} />
              <LabeledNum label="Contingency %" path={['titanTecton', 'contingencyPct']} value={tt.contingencyPct} />
              <CheckboxRow
                label="Titan Tecton replaces this IP"
                path={['titanTecton', 'ip', 'titanReplacesIP']}
                checked={tt.ip.titanReplacesIP}
              />
            </div>
            <div className={styles.tCard}>
              <div className={styles.tCardTitle}>Titan Tecton Cost</div>
              <LabeledNum label="License/tool cost $ (per license)" path={['titanTecton', 'titanToolLicenseCost']} value={tt.titanToolLicenseCost} />
              <LabeledNum label="Licenses purchased" path={['titanTecton', 'layoutGeneration', 'licenses']} value={lg.licenses} />
              <div className={styles.tCardRate}>Total: {formatMoney(impact.titanToolLicenseCost.total)}</div>
              <div className={styles.tCardNote}>
                Buying more licenses runs the job in parallel and compresses schedule — it doesn't add labor cost,
                since supervising effort scales with licenses the same way duration shrinks. Added only to the
                Titan Tecton NRE — not netted away.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compound chart */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📊 Total Project Cost — Conventional vs Titan Tecton, by Volume</div>
        <div className={styles.panelBody}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={compoundData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5DA" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                label={{ value: 'Production Volume', position: 'insideBottom', offset: -5, fontSize: 11 }}
              />
              <YAxis
                tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                tickFormatter={(v) => v >= 1e6 ? `$${(v / 1e6).toFixed(0)}M` : `$${(v / 1e3).toFixed(0)}K`}
              />
              <Tooltip
                formatter={(v) => [formatMoney(v), '']}
                contentStyle={{ fontFamily: 'Consolas', fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontFamily: 'Consolas', fontSize: 12 }} />
              <Bar dataKey="Conventional" fill="#6B6B6B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Titan Tecton" fill="#2D8659" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CTA */}
      <div className={styles.cta}>
        <div className={styles.ctaText}>
          <div className={styles.ctaHeadline}>Ready to save {formatMoney(impact.nre.conventional - impact.nre.titan)}?</div>
          <div className={styles.ctaSub}>
            Titan Tecton is a drop-in replacement for your standard manual layout generation flow.
          </div>
        </div>
        <div className={styles.ctaActions}>
          <button className={styles.ctaBtnPrimary}>Talk to Us</button>
          <button className={styles.ctaBtnGhost}>Download Report</button>
        </div>
      </div>

    </div>
  );
}

function Row({ label, value, bold, win }) {
  return (
    <div className={`${styles.metricRow} ${bold ? styles.total : ''}`}>
      <span className={styles.mLabel}>{label}</span>
      <span className={`${styles.mValue} ${win ? styles.mValueWin : ''}`}>{value}</span>
    </div>
  );
}

// Compact number input bound to a nested inputs path — used inside tables.
function NumInput({ path, value, step }) {
  const dispatch = useDispatch();
  return (
    <input
      type="number"
      step={step}
      className={styles.miniInput}
      value={value}
      onChange={(e) => dispatch(setNestedInputField({ path, value: Number(e.target.value) }))}
    />
  );
}

// Label + number input row — used inside assumption cards.
function LabeledNum({ label, path, value, step }) {
  const dispatch = useDispatch();
  return (
    <div className={styles.tRow}>
      <span className={styles.tRowLabel}>{label}</span>
      <input
        type="number"
        step={step}
        className={styles.tRowInput}
        value={value}
        onChange={(e) => dispatch(setNestedInputField({ path, value: Number(e.target.value) }))}
      />
    </div>
  );
}

function CheckboxRow({ label, path, checked }) {
  const dispatch = useDispatch();
  return (
    <label className={styles.checkboxRow}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => dispatch(setNestedInputField({ path, value: e.target.checked }))}
      />
      {label}
    </label>
  );
}
