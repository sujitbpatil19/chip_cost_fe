'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, useParams } from 'next/navigation';
import { setActiveTab } from '@/store/uiSlice';
import { fetchProject } from '@/store/projectSlice';
import { calculateResults } from '@/store/resultsSlice';
import AppShell from '@/components/AppShell';
import ResultsTab from '@/components/tabs/ResultsTab';
import CostChartsTab from '@/components/tabs/CostChartsTab';
import CellLibraryTab from '@/components/tabs/CellLibraryTab';
import styles from './page.module.scss';

export default function OutputPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;

  const activeTab = useSelector(s => s.ui.activeTab);
  const inputs = useSelector(s => s.project.inputs);
  const project = useSelector(s => s.project.current);

  // Load project + compute results on mount
  useEffect(() => {
    if (projectId && (!project || project.id !== projectId)) {
      dispatch(fetchProject(projectId));
    }
  }, [projectId, project, dispatch]);

  // Recompute results whenever inputs change
  useEffect(() => {
    dispatch(calculateResults(inputs));
  }, [inputs, dispatch]);

  const tabs = [
    { id: 'results', label: 'Results', icon: '📊' },
    { id: 'costCharts', label: 'Cost Charts', icon: '📈' },
    { id: 'cellLibrary', label: 'Cell Library Impact', icon: '🎯', highlight: true }
  ];

  return (
    <AppShell pageTitle="Output" showChat={true}>
      <div className={styles.page}>

        {/* Tab bar */}
        <div className={styles.tabBar}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''} ${tab.highlight ? styles.tabHighlight : ''}`}
              onClick={() => dispatch(setActiveTab(tab.id))}
            >
              <span className={styles.tabIcon}>{tab.icon}</span>
              <span className={styles.tabLabel}>{tab.label}</span>
            </button>
          ))}

          <div className={styles.tabActions}>
            <button
              className={styles.backBtn}
              onClick={() => router.push(`/project/${projectId}/inputs`)}
            >
              ← Edit Inputs
            </button>
          </div>
        </div>

        {/* Tab content — only this scrolls */}
        <div className={styles.tabContent}>
          {activeTab === 'results' && <ResultsTab />}
          {activeTab === 'costCharts' && <CostChartsTab />}
          {activeTab === 'cellLibrary' && <CellLibraryTab />}
        </div>

      </div>
    </AppShell>
  );
}
