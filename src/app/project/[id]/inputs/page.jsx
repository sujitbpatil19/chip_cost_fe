'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, useParams } from 'next/navigation';
import { setInputField, fetchProject, updateProjectInputs } from '@/store/projectSlice';
import AppShell from '@/components/AppShell';
import styles from './page.module.scss';

const NODES = ['180nm','130nm','65nm','40nm','28nm','22nm','16/14nm','10nm','7nm','5nm','3nm','2nm'];
const CATEGORIES = [
  { v: 'mcu', l: 'MCU / IoT' },
  { v: 'digital', l: 'Consumer digital SoC' },
  { v: 'ai', l: 'AI accelerator' },
  { v: 'gpu', l: 'GPU-class' },
  { v: 'rf', l: 'RF / mixed-signal' },
  { v: 'automotive', l: 'Automotive' }
];
const REGIONS = [
  { v: 'us_sv', l: 'US (Silicon Valley)' },
  { v: 'us_other', l: 'US (other)' },
  { v: 'europe', l: 'Europe' },
  { v: 'india', l: 'India' },
  { v: 'china', l: 'China' },
  { v: 'sea', l: 'Southeast Asia' }
];
const PACKAGES = [
  { v: 'qfn', l: 'QFN' },
  { v: 'bga', l: 'BGA (standard)' },
  { v: 'bga_high', l: 'BGA (high pin count)' },
  { v: 'wlcsp', l: 'Wafer-level CSP' },
  { v: 'flipchip', l: 'Flip-chip BGA' },
  { v: 'cowos', l: 'CoWoS / HBM (advanced)' }
];

export default function InputsPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;

  const inputs = useSelector(s => s.project.inputs);
  const project = useSelector(s => s.project.current);
  const loading = useSelector(s => s.project.loading);

  // Load project on mount if not present
  useEffect(() => {
    if (projectId && (!project || project.id !== projectId)) {
      dispatch(fetchProject(projectId));
    }
  }, [projectId, project, dispatch]);

  function update(key, value) {
    dispatch(setInputField({ key, value }));
  }

  async function handleContinue() {
    // Save inputs to backend, then navigate
    if (projectId) {
      await dispatch(updateProjectInputs({ projectId, inputs }));
    }
    router.push(`/project/${projectId}/output`);
  }

  function handleBack() {
    router.push('/create-project');
  }

  return (
    <AppShell pageTitle="Project Inputs">
      <div className={styles.wrapper}>
        <div className={styles.container}>

          <div className={styles.intro}>
            <h1 className={styles.title}>Configure Project Inputs</h1>
            <p className={styles.subtitle}>
              Set your chip project parameters. Results will update on the next page.
            </p>
          </div>

          <div className={styles.grid}>
            {/* Left column */}
            <div className={styles.column}>
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Chip Specifications</div>

                <div className={styles.field}>
                  <label className={styles.label}>Technology Node</label>
                  <select
                    className={styles.select}
                    value={inputs.node}
                    onChange={(e) => update('node', e.target.value)}
                  >
                    {NODES.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Die Area (mm²)</label>
                  <input
                    className={styles.input}
                    type="number"
                    value={inputs.areaMm2}
                    onChange={(e) => update('areaMm2', Number(e.target.value))}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Chip Category</label>
                  <select
                    className={styles.select}
                    value={inputs.category}
                    onChange={(e) => update('category', e.target.value)}
                  >
                    {CATEGORIES.map(c => <option key={c.v} value={c.v}>{c.l}</option>)}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Package Type</label>
                  <select
                    className={styles.select}
                    value={inputs.packageType}
                    onChange={(e) => update('packageType', e.target.value)}
                  >
                    {PACKAGES.map(p => <option key={p.v} value={p.v}>{p.l}</option>)}
                  </select>
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Business Parameters</div>

                <div className={styles.field}>
                  <label className={styles.label}>Production Volume (units)</label>
                  <input
                    className={styles.input}
                    type="number"
                    value={inputs.volume}
                    onChange={(e) => update('volume', Number(e.target.value))}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Target Selling Price ($/unit)</label>
                  <input
                    className={styles.input}
                    type="number"
                    value={inputs.sellingPrice}
                    onChange={(e) => update('sellingPrice', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className={styles.column}>
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Team &amp; Timeline</div>

                <div className={styles.field}>
                  <label className={styles.label}>Team Size (engineers)</label>
                  <input
                    className={styles.input}
                    type="number"
                    value={inputs.teamSize}
                    onChange={(e) => update('teamSize', Number(e.target.value))}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Region</label>
                  <select
                    className={styles.select}
                    value={inputs.region}
                    onChange={(e) => update('region', e.target.value)}
                  >
                    {REGIONS.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Design Duration (months)</label>
                  <input
                    className={styles.input}
                    type="number"
                    value={inputs.designMonths}
                    onChange={(e) => update('designMonths', Number(e.target.value))}
                  />
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Cell Library</div>

                <div className={styles.field}>
                  <label className={styles.label}>Library Type</label>
                  <select
                    className={styles.select}
                    value={inputs.cellLibraryMode}
                    onChange={(e) => update('cellLibraryMode', e.target.value)}
                  >
                    <option value="standard">Standard (Manual)</option>
                    <option value="optimized">Our Cell Library — Titan Tecton (Optimized)</option>
                  </select>
                  <div className={styles.hint}>
                    {inputs.cellLibraryMode === 'optimized'
                      ? 'Titan Tecton generates LVS/DRC-clean layouts, applying a flat 75% reduction to design + verification labor combined. EDA licenses, IP license, and manufacturing (fabrication, yield, dies/wafer, packaging, test) stay exactly the same.'
                      : 'Baseline manual design and verification flow — no discount applied.'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <button className={styles.btnSecondary} onClick={handleBack}>
              ← Back
            </button>
            <button className={styles.btnPrimary} onClick={handleContinue} disabled={loading}>
              {loading ? 'Saving...' : 'View Results →'}
            </button>
          </div>

        </div>
      </div>
    </AppShell>
  );
}
