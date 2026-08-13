'use client';

import { useSelector } from 'react-redux';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { formatMoney } from '@/lib/format';
import styles from './CostChartsTab.module.scss';

const COLORS = ['#1F3A5F', '#4A6FA5', '#2D8659', '#C7772E', '#B03A2E', '#6B6B6B', '#8B8B7B'];

export default function CostChartsTab() {
  const results = useSelector(s => s.results.outputs);

  if (!results) {
    return <div className={styles.empty}>No data available.</div>;
  }

  const costCurve = (results.costCurve || []).map(pt => ({
    volume: pt.volume,
    volumeLabel: pt.volume >= 1e6 ? `${pt.volume/1e6}M` : `${pt.volume/1e3}K`,
    costPerDie: Math.round(pt.ampd)
  }));

  const nreBreakdown = results.nreBreakdown || {};
  const pieData = [
    { name: 'Mask set', value: nreBreakdown.mask || 0 },
    { name: 'Design + verification', value: nreBreakdown.designVerifLabor || 0 },
    { name: 'IP licensing', value: nreBreakdown.ipLicense || 0 },
    { name: 'EDA tools', value: nreBreakdown.edaCost || 0 },
    { name: 'Foundry fees', value: nreBreakdown.foundryFees || 0 },
    { name: 'Contingency', value: nreBreakdown.contingency || 0 },
    { name: 'Titan Tecton license', value: nreBreakdown.titanToolLicenseCost || 0 }
  ].filter(d => d.value > 0);

  const barData = pieData.map(d => ({ name: d.name, cost: d.value }));

  return (
    <div className={styles.container}>

      {/* Chart 1: Cost per die vs volume (line) */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📈 Cost per Die vs. Production Volume</div>
        <div className={styles.panelBody}>
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={costCurve} margin={{ top: 10, right: 30, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5DA" />
                <XAxis
                  dataKey="volumeLabel"
                  tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                  label={{ value: 'Production Volume', position: 'insideBottom', offset: -5, fontSize: 11 }}
                />
                <YAxis
                  tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                  tickFormatter={(v) => `$${v}`}
                  label={{ value: 'Cost per Die', angle: -90, position: 'insideLeft', fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value) => [`$${value}`, 'Cost per die']}
                  contentStyle={{ fontFamily: 'Consolas', fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="costPerDie"
                  stroke="#1F3A5F"
                  strokeWidth={3}
                  dot={{ fill: '#2E86AB', r: 5 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className={styles.chartCaption}>
            As volume grows, fixed NRE costs amortize across more units, dramatically reducing per-die cost.
          </div>
        </div>
      </div>

      {/* Chart 2: NRE breakdown (pie) */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>🎯 NRE Cost Distribution</div>
        <div className={styles.panelBody}>
          <div className={styles.pieRow}>
            <div className={styles.pieWrap}>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={110}
                    fill="#8884d8"
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatMoney(v)} contentStyle={{ fontFamily: 'Consolas', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className={styles.legend}>
              {pieData.map((item, i) => (
                <div key={i} className={styles.legendRow}>
                  <span className={styles.dot} style={{ background: COLORS[i % COLORS.length] }}></span>
                  <span className={styles.legendLabel}>{item.name}</span>
                  <span className={styles.legendValue}>{formatMoney(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chart 3: NRE bar chart */}
      <div className={styles.panel}>
        <div className={styles.panelHeader}>📊 NRE Cost by Category (Bar)</div>
        <div className={styles.panelBody}>
          <div className={styles.chartWrap}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} margin={{ top: 10, right: 20, bottom: 40, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5DA" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fontFamily: 'Consolas' }}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis
                  tick={{ fontSize: 12, fontFamily: 'Consolas' }}
                  tickFormatter={(v) => v >= 1e6 ? `$${(v/1e6).toFixed(1)}M` : `$${(v/1e3).toFixed(0)}K`}
                />
                <Tooltip
                  formatter={(v) => [formatMoney(v), 'Cost']}
                  contentStyle={{ fontFamily: 'Consolas', fontSize: 12 }}
                />
                <Bar dataKey="cost" fill="#1F3A5F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}
