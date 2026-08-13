'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { setTitanField, setTitanEdaField, setTitanActivityField, setTitanThroughputField } from '@/store/projectSlice';
import { calculateTitanImpact } from '@/store/resultsSlice';
import { formatMoney, formatCount } from '@/lib/format';
import styles from './TitanImpactTab.module.scss';

const UNITS = ['hours', 'days', 'months'];

export default function TitanImpactTab() {
  const dispatch = useDispatch();
  const inputs = useSelector(s => s.project.inputs);
  const impact = useSelector(s => s.results.titanImpact);

  const titan = inputs.titan;

  // Recompute when any Titan Tecton assumption changes
  useEffect(() => {
    dispatch(calculateTitanImpact({
      node: inputs.node,
      areaMm2: inputs.areaMm2,
      activities: titan.activities,
      edaConventional: titan.edaConventional,
      edaTitan: titan.edaTitan,
      ipLicense: titan.ipLicense,
      titanReplacesIp: titan.titanReplacesIp,
      ipLicenseReplacementValue: titan.ipLicenseReplacementValue,
      titanToolCost: titan.titanToolCost,
      contingencyPct: titan.contingencyPct,
      loadedSalaryPerYear: titan.loadedSalaryPerYear
    }));
  }, [inputs.node, inputs.areaMm2, titan, dispatch]);

  if (!impact) {
    return <div className={styles.empty}>Computing impact...</div>;
  }

  const { manufacturing, activities, totals, nre, savings } = impact;

  const speedupData = activities.map(a => ({
    label: a.label,
    speedup: isFinite(a.speedup) ? a.speedup : 0
  }));

  function updateActivity(key, side, field, value) {
    dispatch(setTitanActivityField({ key, side, field, value }));
  }

  function updateThroughput(key, field, value) {
    dispatch(setTitanThroughputField({ key, field, value }));
  }

  const layoutRaw = titan.activities.find(a => a.key === 'layoutGeneration');
  const layoutComputed = activities.find(a => a.key === 'layoutGeneration');

  return (
    <div className={styles.container}>

      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroBadge}>ENGINEERING &amp; PRODUCTIVITY IMPACT</div>
        <h2 className={styles.heroTitle}>GenChip / Titan Tecton — Engineering Effort, Not Physics</h2>
        <p className={styles.heroSub}>
          Manufacturing parameters (die area, yield, dies per wafer, wafer cost) are held identical
          between Conventional and Titan Tecton. The savings below come entirely from engineering
          effort, calendar time, and tooling — because Titan Tecton generates layouts that are
          already LVS/DRC-clean, collapsing a multi-team, multi-month step into hours.
        </p>
        <div className={styles.heroProject}>
          Analysis: <strong>{inputs.node}</strong> · <strong>{inputs.areaMm2} mm²</strong> ·
          <strong> {formatMoney(titan.loadedSalaryPerYear)}/engineer/yr</strong>
        </div>
      </div>

      {/* Activity table */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>⚙️ Activity-Level Engineering Effort</div>
        <div className={styles.panelBody}>
          <div className={styles.tableWrap}>
            <table className={styles.activityTable}>
              <thead>
                <tr>
                  <th>Activity</th>
                  <th className={styles.groupHeadConv}>Conv. Team</th>
                  <th className={styles.groupHeadConv}>Conv. Duration</th>
                  <th className={styles.groupHeadTitan}>Titan Team</th>
                  <th className={styles.groupHeadTitan}>Titan Duration</th>
                  <th>Speedup</th>
                </tr>
              </thead>
              <tbody>
                {activities.map(a => {
                  const isThroughput = !!a.throughput;
                  return (
                    <tr key={a.key}>
                      <td>
                        <span className={styles.activityLabel}>{a.label}</span>
                        {isThroughput && (
                          <span className={styles.activityNote}>
                            Computed from the cell library throughput model below ↓
                          </span>
                        )}
                      </td>
                      {isThroughput ? (
                        <>
                          <td className={styles.mono}>{a.conventional.team}</td>
                          <td className={styles.mono}>{formatCount(Math.round(a.conventional.duration))} hrs</td>
                          <td className={styles.mono}>{a.titan.team}</td>
                          <td className={styles.mono}>{a.titan.duration.toFixed(1)} hrs</td>
                        </>
                      ) : (
                        <>
                          <td>
                            <input
                              className={styles.smallInput}
                              type="number"
                              min="1"
                              value={a.conventional.team}
                              onChange={e => updateActivity(a.key, 'conventional', 'team', Number(e.target.value))}
                            />
                          </td>
                          <td>
                            <input
                              className={styles.smallInput}
                              type="number"
                              min="0"
                              step="0.1"
                              value={a.conventional.duration}
                              onChange={e => updateActivity(a.key, 'conventional', 'duration', Number(e.target.value))}
                            />
                            <select
                              className={styles.unitSelect}
                              value={a.conventional.unit}
                              onChange={e => updateActivity(a.key, 'conventional', 'unit', e.target.value)}
                            >
                              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                          </td>
                          <td>
                            <input
                              className={styles.smallInput}
                              type="number"
                              min="1"
                              value={a.titan.team}
                              onChange={e => updateActivity(a.key, 'titan', 'team', Number(e.target.value))}
                            />
                          </td>
                          <td>
                            <input
                              className={styles.smallInput}
                              type="number"
                              min="0"
                              step="0.1"
                              value={a.titan.duration}
                              onChange={e => updateActivity(a.key, 'titan', 'duration', Number(e.target.value))}
                            />
                            <select
                              className={styles.unitSelect}
                              value={a.titan.unit}
                              onChange={e => updateActivity(a.key, 'titan', 'unit', e.target.value)}
                            >
                              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                          </td>
                        </>
                      )}
                      <td>
                        {a.speedup > 1.01
                          ? <span className={styles.speedupBadge}>{a.speedup.toFixed(0)}×</span>
                          : <span className={styles.speedupBadgeFlat}>1×</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Layout Generation — cell library throughput model */}
      {layoutRaw && layoutComputed && (
        <div className={styles.panel}>
          <div className={styles.panelHeader}>🧬 Layout Generation — Cell Library Throughput Model</div>
          <div className={styles.panelBody}>
            <p className={styles.mfgNote}>
              Titan Tecton's rate is set by your benchmark (layouts generated ÷ hours taken).
              Conventional time is derived the same way from an editable per-engineer throughput
              assumption — not typed in as a fixed duration.
            </p>
            <div className={styles.assumptionsGrid}>
              <div className={styles.assumptionCard}>
                <div className={styles.assumptionTitle}>Cell Library &amp; Project Scope</div>
                <AssumptionField label="Cells in library" value={layoutRaw.cellsInLibrary}
                  onChange={v => updateThroughput('layoutGeneration', 'cellsInLibrary', v)} />
                <AssumptionField label="Total layouts needed" value={layoutRaw.totalLayouts}
                  onChange={v => updateThroughput('layoutGeneration', 'totalLayouts', v)} />
              </div>
              <div className={styles.assumptionCard}>
                <div className={styles.assumptionTitle}>Titan Tecton Benchmark</div>
                <AssumptionField label="Layouts generated" value={layoutRaw.titanLayoutsGenerated}
                  onChange={v => updateThroughput('layoutGeneration', 'titanLayoutsGenerated', v)} />
                <AssumptionField label="Hours taken" value={layoutRaw.titanHoursTaken}
                  onChange={v => updateThroughput('layoutGeneration', 'titanHoursTaken', v)} />
                <AssumptionField label="Engineers supervising" value={layoutRaw.titanTeamSize}
                  onChange={v => updateThroughput('layoutGeneration', 'titanTeamSize', v)} />
                <div className={styles.mfgSame} style={{ marginTop: 8 }}>
                  Rate: {formatCount(Math.round(layoutComputed.throughput.titanRatePerHour))} layouts/hr
                </div>
              </div>
              <div className={styles.assumptionCard}>
                <div className={styles.assumptionTitle}>Conventional Throughput</div>
                <AssumptionField label="Layouts/engineer/day" value={layoutRaw.conventionalThroughputPerEngineerPerDay}
                  onChange={v => updateThroughput('layoutGeneration', 'conventionalThroughputPerEngineerPerDay', v)} />
                <AssumptionField label="Team size" value={layoutRaw.conventionalTeamSize}
                  onChange={v => updateThroughput('layoutGeneration', 'conventionalTeamSize', v)} />
                <div className={styles.mfgSame} style={{ marginTop: 8 }}>
                  Rate: {layoutComputed.throughput.conventionalRatePerHour.toFixed(2)} layouts/hr/eng
                </div>
              </div>
              <div className={styles.assumptionCard}>
                <div className={styles.assumptionTitle}>Result</div>
                <div className={styles.assumptionField}><label>Conventional time</label><strong>{formatCount(Math.round(layoutComputed.conventional.duration))} hrs</strong></div>
                <div className={styles.assumptionField}><label>Titan Tecton time</label><strong>{layoutComputed.titan.duration.toFixed(1)} hrs</strong></div>
                <div className={styles.assumptionField}><label>Speedup</label><strong className={styles.win}>{layoutComputed.speedup.toFixed(0)}×</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Engineering & Productivity Impact summary */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📋 Engineering &amp; Productivity Impact</div>
        <div className={styles.panelBody}>
          <table className={styles.summaryTable}>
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
                <td className={styles.mono}>{formatCount(Math.round(activities.reduce((s, a) => s + a.conventional.effort, 0)))}</td>
                <td className={styles.mono}>{activities.reduce((s, a) => s + a.titan.effort, 0).toFixed(2)}</td>
                <td className={styles.win}>−{formatCount(Math.round(totals.effortSaved))}</td>
              </tr>
              <tr>
                <td>Design/Verification Time (months)</td>
                <td className={styles.mono}>{activities.reduce((s, a) => s + a.conventional.months, 0).toFixed(1)}</td>
                <td className={styles.mono}>{activities.reduce((s, a) => s + a.titan.months, 0).toFixed(2)}</td>
                <td className={styles.win}>−{totals.designTimeSavedMonths.toFixed(1)}</td>
              </tr>
              <tr>
                <td>Design/Verification Labor Cost</td>
                <td className={styles.mono}>{formatMoney(nre.conventional.breakdown.designLabor)}</td>
                <td className={styles.mono}>{formatMoney(nre.titan.breakdown.designLabor)}</td>
                <td className={styles.win}>{formatMoney(savings.laborSaved)}</td>
              </tr>
              <tr>
                <td>EDA Seats × Months</td>
                <td className={styles.mono}>{titan.edaConventional.seats} × {titan.edaConventional.months}mo</td>
                <td className={styles.mono}>{titan.edaTitan.seats} × {titan.edaTitan.months}mo</td>
                <td className={styles.win}>{formatMoney(savings.edaSaved)}</td>
              </tr>
              <tr>
                <td>EDA Cost</td>
                <td className={styles.mono}>{formatMoney(nre.conventional.breakdown.edaCost)}</td>
                <td className={styles.mono}>{formatMoney(nre.titan.breakdown.edaCost)}</td>
                <td className={styles.win}>{formatMoney(savings.edaSaved)}</td>
              </tr>
              <tr>
                <td>IP License</td>
                <td className={styles.mono}>{formatMoney(nre.conventional.breakdown.ipLicense)}</td>
                <td className={styles.mono}>{formatMoney(nre.titan.breakdown.ipLicense)}</td>
                <td>{savings.ipSaved !== 0 ? <span className={styles.win}>{formatMoney(savings.ipSaved)}</span> : 'unchanged'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Manufacturing Parameters — frozen, identical both sides */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🏭 Manufacturing Parameters</div>
        <div className={styles.panelBody}>
          <p className={styles.mfgNote}>
            Titan Tecton does not alter manufacturing economics in this model — these values are
            identical for Conventional and Titan Tecton.
          </p>
          <div className={styles.mfgGrid}>
            <MfgCard label="Die area" value={`${manufacturing.areaMm2} mm²`} />
            <MfgCard label="Dies per wafer" value={formatCount(manufacturing.diesPerWafer)} />
            <MfgCard label="Yield" value={`${(manufacturing.yield * 100).toFixed(1)}%`} />
            <MfgCard label="Packaging yield" value={`${(manufacturing.packagingYield * 100).toFixed(0)}%`} />
            <MfgCard label="Wafer cost" value={formatMoney(manufacturing.waferCost)} />
            <MfgCard label="Cost per good die" value={formatMoney(manufacturing.costPerGoodDie)} />
          </div>
        </div>
      </div>

      {/* Mega savings dashboard */}
      <div className={styles.savingsMega}>
        <div className={styles.savingsTop}>NET PROJECT SAVINGS</div>
        <div className={styles.savingsNumber}>{formatMoney(savings.netProjectSavings)}</div>
        <div className={styles.savingsContext}>
          = NRE savings — manufacturing/production cost is identical on both sides, so it cancels
          out of the total project cost delta.
        </div>
        <div className={styles.savingsDetail}>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(savings.nreSavings)}</div>
            <div className={styles.sdLabel}>NRE SAVINGS</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{savings.nreReductionPct.toFixed(0)}%</div>
            <div className={styles.sdLabel}>NRE REDUCTION</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatCount(Math.round(totals.effortSaved))}</div>
            <div className={styles.sdLabel}>ENGINEER-MONTHS SAVED</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{totals.designTimeSavedMonths.toFixed(1)}mo</div>
            <div className={styles.sdLabel}>TIME SAVED</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(savings.edaSaved)}</div>
            <div className={styles.sdLabel}>EDA COST SAVED</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(savings.laborSaved)}</div>
            <div className={styles.sdLabel}>LABOR COST SAVED</div>
          </div>
          <div className={styles.sdItem}>
            <div className={`${styles.sdNum} ${styles.sdNumNeg}`}>−{formatMoney(titan.titanToolCost)}</div>
            <div className={styles.sdLabel}>TITAN TECTON LICENSE</div>
          </div>
        </div>
      </div>

      {/* Speedup chart */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📊 Speedup by Activity</div>
        <div className={styles.panelBody}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={speedupData} margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5DA" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fontFamily: 'Consolas' }}
                angle={-15}
                textAnchor="end"
                height={60}
              />
              <YAxis
                tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                tickFormatter={(v) => `${v}×`}
              />
              <Tooltip
                formatter={(v) => [`${v.toFixed(0)}×`, 'Speedup']}
                contentStyle={{ fontFamily: 'Consolas', fontSize: 12 }}
              />
              <Bar dataKey="speedup" radius={[6, 6, 0, 0]}>
                {speedupData.map((entry, i) => (
                  <Cell key={i} fill={entry.speedup > 1.01 ? '#2D8659' : '#C9C9C0'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Assumptions */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🧮 Salary, EDA, IP &amp; Titan Tecton Cost Assumptions</div>
        <div className={styles.panelBody}>
          <div className={styles.assumptionsGrid}>
            <div className={styles.assumptionCard}>
              <div className={styles.assumptionTitle}>Engineer Salary</div>
              <AssumptionField label="Loaded $/engineer/yr" value={titan.loadedSalaryPerYear}
                onChange={v => dispatch(setTitanField({ field: 'loadedSalaryPerYear', value: v }))} />
              <div className={styles.mfgSame} style={{ marginTop: 8 }}>
                Drives every labor cost below — set it directly instead of picking a region.
              </div>
            </div>
            <div className={styles.assumptionCard}>
              <div className={styles.assumptionTitle}>Conventional EDA</div>
              <AssumptionField label="Seats" value={titan.edaConventional.seats}
                onChange={v => dispatch(setTitanEdaField({ side: 'edaConventional', field: 'seats', value: v }))} />
              <AssumptionField label="Months" value={titan.edaConventional.months}
                onChange={v => dispatch(setTitanEdaField({ side: 'edaConventional', field: 'months', value: v }))} />
              <AssumptionField label="$/seat/yr" value={titan.edaConventional.annualPerSeat}
                onChange={v => dispatch(setTitanEdaField({ side: 'edaConventional', field: 'annualPerSeat', value: v }))} />
            </div>
            <div className={styles.assumptionCard}>
              <div className={styles.assumptionTitle}>Titan Tecton EDA</div>
              <AssumptionField label="Seats" value={titan.edaTitan.seats}
                onChange={v => dispatch(setTitanEdaField({ side: 'edaTitan', field: 'seats', value: v }))} />
              <AssumptionField label="Months" value={titan.edaTitan.months}
                onChange={v => dispatch(setTitanEdaField({ side: 'edaTitan', field: 'months', value: v }))} />
              <AssumptionField label="$/seat/yr" value={titan.edaTitan.annualPerSeat}
                onChange={v => dispatch(setTitanEdaField({ side: 'edaTitan', field: 'annualPerSeat', value: v }))} />
            </div>
            <div className={styles.assumptionCard}>
              <div className={styles.assumptionTitle}>IP &amp; Contingency</div>
              <AssumptionField label="IP license $" value={titan.ipLicense}
                onChange={v => dispatch(setTitanField({ field: 'ipLicense', value: v }))} />
              <AssumptionField label="Contingency %" value={titan.contingencyPct * 100}
                onChange={v => dispatch(setTitanField({ field: 'contingencyPct', value: v / 100 }))} />
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={titan.titanReplacesIp}
                  onChange={e => dispatch(setTitanField({ field: 'titanReplacesIp', value: e.target.checked }))}
                />
                Titan Tecton replaces this IP
              </label>
            </div>
            <div className={styles.assumptionCard}>
              <div className={styles.assumptionTitle}>Titan Tecton Cost</div>
              <AssumptionField label="License/tool cost $" value={titan.titanToolCost}
                onChange={v => dispatch(setTitanField({ field: 'titanToolCost', value: v }))} />
              <div className={styles.mfgSame} style={{ marginTop: 8 }}>
                Added only to the Titan Tecton NRE — not netted away.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🔬 How Titan Tecton Creates Savings</div>
        <div className={styles.panelBody}>
          {[
            { title: 'Layout generation is automated and LVS/DRC-clean', desc: `Conventional layout+LVS+DRC needs ${activities.find(a => a.key === 'layoutGeneration')?.conventional.team ?? '—'} engineers over ${activities.find(a => a.key === 'layoutGeneration')?.conventional.months.toFixed(1) ?? '—'} months; Titan Tecton does it with ${activities.find(a => a.key === 'layoutGeneration')?.titan.team ?? '—'} engineer(s) in ${activities.find(a => a.key === 'layoutGeneration')?.titan.duration ?? '—'} ${activities.find(a => a.key === 'layoutGeneration')?.titan.unit ?? ''}.` },
            { title: 'Engineer-months collapse', desc: `Total effort: ${activities.reduce((s, a) => s + a.conventional.effort, 0).toFixed(0)} → ${activities.reduce((s, a) => s + a.titan.effort, 0).toFixed(2)} engineer-months.` },
            { title: 'Labor cost drops', desc: `${formatMoney(nre.conventional.breakdown.designLabor)} → ${formatMoney(nre.titan.breakdown.designLabor)} in design/verification labor.` },
            { title: 'Fewer EDA seats, less tool-time', desc: `${formatMoney(nre.conventional.breakdown.edaCost)} → ${formatMoney(nre.titan.breakdown.edaCost)} in EDA licensing.` },
            { title: 'Manufacturing cost stays flat', desc: `Die area, yield, dies/wafer and wafer cost are unchanged — the entire ${formatMoney(savings.nreSavings)} NRE saving flows straight to net project savings.` }
          ].map((step, i) => (
            <div key={i} className={styles.step}>
              <div className={styles.stepNum}>{i + 1}</div>
              <div className={styles.stepContent}>
                <div className={styles.stepTitle}>{step.title}</div>
                <div className={styles.stepDesc}>{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className={styles.cta}>
        <div className={styles.ctaText}>
          <div className={styles.ctaHeadline}>Ready to save {formatMoney(savings.netProjectSavings)}?</div>
          <div className={styles.ctaSub}>
            Titan Tecton is custom-benchmarked against your team's actual design flow.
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

function MfgCard({ label, value }) {
  return (
    <div className={styles.mfgCard}>
      <div className={styles.mfgLabel}>{label}</div>
      <div className={styles.mfgValue}>{value}</div>
      <div className={styles.mfgSame}>same, Conv. = Titan</div>
    </div>
  );
}

function AssumptionField({ label, value, onChange }) {
  return (
    <div className={styles.assumptionField}>
      <label>{label}</label>
      <input
        className={styles.assumptionInput}
        type="number"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  );
}
