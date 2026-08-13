'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { setInputField } from '@/store/projectSlice';
import { calculateCellLibraryImpact } from '@/store/resultsSlice';
import { formatMoney, formatCount } from '@/lib/format';
import styles from './CellLibraryTab.module.scss';

export default function CellLibraryTab() {
  const dispatch = useDispatch();
  const inputs = useSelector(s => s.project.inputs);
  const cellImpact = useSelector(s => s.results.cellLibraryImpact);

  // Recompute when inputs change
  useEffect(() => {
    dispatch(calculateCellLibraryImpact({
      areaMm2: inputs.areaMm2,
      node: inputs.node,
      volume: inputs.volume,
      aiAreaFactor: inputs.aiAreaFactor
    }));
  }, [inputs.areaMm2, inputs.node, inputs.volume, inputs.aiAreaFactor, dispatch]);

  if (!cellImpact) {
    return <div className={styles.empty}>Computing impact...</div>;
  }

  const { impact, compound } = cellImpact;
  const b = impact.baseline;
  const o = impact.optimized;

  const compoundData = (compound || []).map(pt => ({
    volume: pt.volume,
    label: pt.volume >= 1e6 ? `${pt.volume/1e6}M` : `${pt.volume/1e3}K`,
    savings: pt.savings,
    isCurrent: pt.volume === inputs.volume
  }));

  return (
    <div className={styles.container}>

      {/* Hero */}
      <div className={styles.hero}>
        <div className={styles.heroBadge}>STRATEGIC ANALYSIS</div>
        <h2 className={styles.heroTitle}>Cell Library Choice = Millions in Savings</h2>
        <p className={styles.heroSub}>
          Cell library quality changes die area → dies per wafer → yield → cost per die.
          Small area reductions compound into large dollar savings.
        </p>
        <div className={styles.heroProject}>
          Analysis: <strong>{inputs.node}</strong> · <strong>{inputs.areaMm2} mm²</strong> ·
          <strong> {formatCount(inputs.volume)} units</strong>
        </div>
      </div>

      {/* Side-by-side */}
      <div className={styles.comparison}>
        <div className={styles.card}>
          <div className={`${styles.cardLabel} ${styles.baseline}`}>BASELINE</div>
          <h3 className={styles.cardTitle}>Standard Commercial Library</h3>
          <Row label="Cell area factor" value="1.00 (baseline)" />
          <Row label="Die area" value={`${b.areaMm2.toFixed(0)} mm²`} />
          <Row label="Dies per 300mm wafer" value={formatCount(b.diesPerWafer)} />
          <Row label="Yield" value={`${(b.yield * 100).toFixed(1)}%`} />
          <Row label="Cost per good die" value={formatMoney(b.costPerGoodDie)} />
          <Row label="Total production" value={formatMoney(b.totalProductionCost)} bold />
        </div>

        <div className={styles.arrow}>→</div>

        <div className={`${styles.card} ${styles.cardWin}`}>
          <div className={`${styles.cardLabel} ${styles.optimized}`}>AI-OPTIMIZED</div>
          <h3 className={`${styles.cardTitle} ${styles.cardTitleWin}`}>AI-Optimized Cell Library ✨</h3>
          <Row label="Cell area factor" value={`${inputs.aiAreaFactor.toFixed(2)} (−${((1-inputs.aiAreaFactor)*100).toFixed(0)}%)`} win />
          <Row label="Die area" value={`${o.areaMm2.toFixed(0)} mm²`} win />
          <Row label="Dies per 300mm wafer" value={formatCount(o.diesPerWafer)} win />
          <Row label="Yield" value={`${(o.yield * 100).toFixed(1)}%`} win />
          <Row label="Cost per good die" value={formatMoney(o.costPerGoodDie)} win />
          <Row label="Total production" value={formatMoney(o.totalProductionCost)} bold win />
        </div>
      </div>

      {/* Mega savings */}
      <div className={styles.savingsMega}>
        <div className={styles.savingsTop}>TOTAL PROJECT SAVINGS</div>
        <div className={styles.savingsNumber}>{formatMoney(impact.totalSavings)}</div>
        <div className={styles.savingsContext}>
          saved with AI-Optimized cell libraries over your production run
        </div>
        <div className={styles.savingsDetail}>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{formatMoney(impact.savingsPerDie)}</div>
            <div className={styles.sdLabel}>SAVED PER DIE</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>{impact.savingsPct.toFixed(0)}%</div>
            <div className={styles.sdLabel}>COST REDUCTION</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>+{o.diesPerWafer - b.diesPerWafer}</div>
            <div className={styles.sdLabel}>DIES PER WAFER</div>
          </div>
          <div className={styles.sdItem}>
            <div className={styles.sdNum}>+{((o.yield - b.yield) * 100).toFixed(1)}%</div>
            <div className={styles.sdLabel}>YIELD IMPROVEMENT</div>
          </div>
        </div>
      </div>

      {/* Slider */}
      <div className={styles.sliderCard}>
        <div className={styles.sliderHeader}>
          <div>
            <div className={styles.sliderTitle}>Test Your Own Assumption</div>
            <div className={styles.sliderSub}>Drag to change AI cell library area reduction</div>
          </div>
          <div className={styles.sliderValue}>
            −{((1 - inputs.aiAreaFactor) * 100).toFixed(0)}% area
          </div>
        </div>
        <input
          type="range"
          min="0.80"
          max="0.95"
          step="0.01"
          value={inputs.aiAreaFactor}
          onChange={(e) => dispatch(setInputField({ key: 'aiAreaFactor', value: Number(e.target.value) }))}
          className={styles.slider}
        />
        <div className={styles.sliderLabels}>
          <span>−20% (aggressive)</span>
          <span>−15%</span>
          <span>−10%</span>
          <span>−5% (conservative)</span>
        </div>
        <div className={styles.sliderNote}>
          Published DTCO papers show 8–15% area reduction is typical.
        </div>
      </div>

      {/* Compound chart */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📊 Savings Compound With Volume</div>
        <div className={styles.panelBody}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={compoundData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5DA" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                label={{ value: 'Production Volume', position: 'insideBottom', offset: -5, fontSize: 11 }}
              />
              <YAxis
                tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                tickFormatter={(v) => v >= 1e6 ? `$${(v/1e6).toFixed(0)}M` : `$${(v/1e3).toFixed(0)}K`}
              />
              <Tooltip
                formatter={(v) => [formatMoney(v), 'Savings']}
                contentStyle={{ fontFamily: 'Consolas', fontSize: 12 }}
              />
              <Bar dataKey="savings" radius={[6, 6, 0, 0]}>
                {compoundData.map((entry, i) => (
                  <Cell key={i} fill={entry.isCurrent ? '#1F3A5F' : '#2D8659'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* How it works */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🔬 How the Compounding Effect Works</div>
        <div className={styles.panelBody}>
          {[
            { title: 'Smaller cells → smaller die', desc: `${((1-inputs.aiAreaFactor)*100).toFixed(0)}% cell reduction shrinks die from ${inputs.areaMm2} mm² to ${o.areaMm2.toFixed(0)} mm².` },
            { title: 'More dies per wafer', desc: `Smaller die geometry: ${b.diesPerWafer} → ${o.diesPerWafer} dies per wafer.` },
            { title: 'Higher yield', desc: `Smaller die area improves yield from ${(b.yield*100).toFixed(1)}% to ${(o.yield*100).toFixed(1)}% (Poisson model).` },
            { title: 'Lower cost per die', desc: `Combined effect: ${formatMoney(b.costPerGoodDie)} → ${formatMoney(o.costPerGoodDie)}.` },
            { title: 'Multiplied by volume', desc: `${formatMoney(impact.savingsPerDie)}/die × ${formatCount(inputs.volume)} units = ${formatMoney(impact.totalSavings)} total.` }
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
          <div className={styles.ctaHeadline}>Ready to save {formatMoney(impact.totalSavings)}?</div>
          <div className={styles.ctaSub}>
            Our AI-optimized cell libraries are custom-built for your target node.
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
