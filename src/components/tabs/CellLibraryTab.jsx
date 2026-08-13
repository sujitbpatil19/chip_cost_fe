'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { setInputField } from '@/store/projectSlice';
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
  }, [
    inputs.node, inputs.areaMm2, inputs.category, inputs.volume, inputs.teamSize,
    inputs.region, inputs.designMonths, inputs.packageType, inputs.sellingPrice,
    inputs.cellLibraryMode, dispatch
  ]);

  if (!cellImpact) {
    return <div className={styles.empty}>Computing impact...</div>;
  }

  const { impact, compound } = cellImpact;
  const m = impact.manufacturing;
  const isOptimized = impact.mode === 'optimized';

  const compoundData = (compound || []).map(pt => ({
    volume: pt.volume,
    label: pt.volume >= 1e6 ? `${pt.volume / 1e6}M` : `${pt.volume / 1e3}K`,
    'Standard (Manual)': pt.totalBillStandard,
    'Titan Tecton (Optimized)': pt.totalBillOptimized,
    savingsPct: pt.savingsPct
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
          replacing manual design AND verification effort with a flat 75% reduction. Fabrication,
          yield, dies/wafer, packaging, and test stay on the exact same standard manufacturing method,
          and EDA licenses / IP license are unaffected — those cover tooling and third-party IP unrelated
          to the cell library.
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
            Standard (Manual)
          </button>
          <button
            className={`${styles.toggleBtn} ${styles.toggleBtnWin} ${isOptimized ? styles.toggleBtnActiveWin : ''}`}
            onClick={() => selectMode('optimized')}
          >
            Titan Tecton (Optimized)
          </button>
        </div>
      </div>

      {/* Side-by-side */}
      <div className={styles.comparison}>
        <div className={styles.card}>
          <div className={`${styles.cardLabel} ${styles.baseline}`}>STANDARD</div>
          <h3 className={styles.cardTitle}>Standard (Manual)</h3>
          <Row label="Die area" value={`${m.areaMm2.toFixed(0)} mm²`} />
          <Row label="Dies per 300mm wafer" value={formatCount(m.diesPerWafer)} />
          <Row label="Yield" value={`${(m.yield * 100).toFixed(1)}%`} />
          <Row label="Cost per good die" value={formatMoney(m.costPerGoodDie)} />
          <Row label="Design + verification cost" value={formatMoney(impact.designCost.before)} />
          <Row label="Total project cost" value={formatMoney(impact.totalBill.before)} bold />
        </div>

        <div className={styles.arrow}>→</div>

        <div className={`${styles.card} ${styles.cardWin}`}>
          <div className={`${styles.cardLabel} ${styles.optimized}`}>TITAN TECTON</div>
          <h3 className={`${styles.cardTitle} ${styles.cardTitleWin}`}>Our Cell Library — Titan Tecton (Optimized) ✨</h3>
          <Row label="Die area" value={`${m.areaMm2.toFixed(0)} mm²`} />
          <Row label="Dies per 300mm wafer" value={formatCount(m.diesPerWafer)} />
          <Row label="Yield" value={`${(m.yield * 100).toFixed(1)}%`} />
          <Row label="Cost per good die" value={formatMoney(m.costPerGoodDie)} />
          <Row label="Design + verification cost" value={formatMoney(impact.designCost.after)} win />
          <Row label="Total project cost" value={formatMoney(impact.totalBill.after)} bold win />
        </div>
      </div>
      <div className={styles.sameNote}>
        Die area, dies/wafer, yield, and cost per good die are identical on both sides —
        the Cell Library choice never changes the standard manufacturing method. EDA licenses
        and IP license are also unaffected on both sides.
      </div>

      {/* Mega savings */}
      <div className={styles.savingsMega}>
        <div className={styles.savingsTop}>DESIGN + VERIFICATION SAVINGS</div>
        <div className={styles.savingsNumber}>{formatMoney(impact.designCost.savings)}</div>
        <div className={styles.savingsContext}>
          saved on design + verification cost with Titan Tecton — a flat {impact.designCost.savingsPct.toFixed(0)}% reduction
        </div>
        <div className={styles.savingsDetail}>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{impact.designCost.savingsPct.toFixed(0)}%</div>
            <div className={styles.sdLabel}>DESIGN + VERIF. REDUCTION</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(impact.totalBill.savings)}</div>
            <div className={styles.sdLabel}>TOTAL PROJECT SAVINGS</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{impact.totalBill.savingsPct.toFixed(1)}%</div>
            <div className={styles.sdLabel}>OF TOTAL PROJECT COST</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>0%</div>
            <div className={styles.sdLabel}>CHANGE TO YIELD / DIES-PER-WAFER</div>
          </div>
        </div>
      </div>

      {/* Compound chart */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📊 Total Project Cost — Standard vs Titan Tecton, by Volume</div>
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
              <Bar dataKey="Standard (Manual)" fill="#6B6B6B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Titan Tecton (Optimized)" fill="#2D8659" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className={styles.chartNote}>
            The design + verification saving is a fixed, one-time dollar amount ({formatMoney(impact.designCost.savings)}) —
            it does not scale with volume. As production volume grows, that same dollar saving becomes a
            smaller slice of a larger total project cost (still {formatMoney(impact.totalBill.savings)} saved every time).
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🔬 How Titan Tecton's Savings Work</div>
        <div className={styles.panelBody}>
          {[
            { title: 'Titan Tecton generates LVS/DRC-clean layouts', desc: 'It replaces manual design effort AND manual verification (LVS/DRC) effort — the two line items the toggle discounts together.' },
            { title: 'Flat 75% reduction on design + verification', desc: `Combined design + verification cost: ${formatMoney(impact.designCost.before)} → ${formatMoney(impact.designCost.after)} (always exactly 75% off).` },
            { title: 'Manufacturing stays fixed', desc: `Die area (${m.areaMm2.toFixed(0)} mm²), dies/wafer (${formatCount(m.diesPerWafer)}), yield (${(m.yield * 100).toFixed(1)}%), and cost per good die (${formatMoney(m.costPerGoodDie)}) are identical either way.` },
            { title: 'EDA licenses and IP license untouched', desc: 'EDA tool licenses cover the broader chip-level flow (synthesis, STA, place & route) and IP license covers third-party functional IP — both unrelated to the cell library, so neither is discounted. Mask, foundry fees, and contingency are also computed exactly as before.' },
            { title: 'Total project cost drops by the savings amount', desc: `${formatMoney(impact.totalBill.before)} → ${formatMoney(impact.totalBill.after)}, a savings of ${formatMoney(impact.totalBill.savings)} (${impact.totalBill.savingsPct.toFixed(1)}% of total project cost at this volume).` }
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
          <div className={styles.ctaHeadline}>Ready to save {formatMoney(impact.designCost.savings)} on design + verification?</div>
          <div className={styles.ctaSub}>
            Titan Tecton is a drop-in replacement for your standard manual design and verification flow.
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
