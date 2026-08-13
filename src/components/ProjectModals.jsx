'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useState, useEffect } from 'react';
import {
  closeViewProject, closeEditProject, closeSettings,
  openViewProject, openEditProject
} from '@/store/uiSlice';
import { updateProjectMeta, setMetaField } from '@/store/projectSlice';
import Modal from './Modal';
import styles from './ProjectModals.module.scss';

// ===== View Project Modal =====
export function ViewProjectModal() {
  const dispatch = useDispatch();
  const open = useSelector(s => s.ui.viewProjectModalOpen);
  const project = useSelector(s => s.project.current);
  const meta = useSelector(s => s.project.meta);
  const inputs = useSelector(s => s.project.inputs);

  return (
    <Modal open={open} onClose={() => dispatch(closeViewProject())} title="Project Details">
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Project Info</div>
        <Row label="Name" value={meta?.name || '—'} />
        <Row label="Tags" value={meta?.tags || '—'} />
        <Row label="Description" value={meta?.description || '—'} />
        <Row label="Project ID" value={project?.id || '—'} />
        <Row label="Created" value={project?.createdAt ? new Date(project.createdAt).toLocaleString() : '—'} />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Inputs</div>
        <Row label="Technology Node" value={inputs.node} />
        <Row label="Die Area (mm²)" value={inputs.areaMm2} />
        <Row label="Chip Category" value={inputs.category} />
        <Row label="Production Volume" value={inputs.volume?.toLocaleString()} />
        <Row label="Package Type" value={inputs.packageType} />
        <Row label="Selling Price ($)" value={inputs.sellingPrice} />
        <Row label="Cell Library" value={inputs.cellLibraryMode === 'optimized' ? 'Titan Tecton (Optimized)' : 'Conventional (Manual)'} />
        <Row label="Loaded $/engineer/yr" value={inputs.titanTecton?.loadedSalaryPerYear?.toLocaleString()} />
      </div>

      <div className={styles.actions}>
        <button className={styles.btnSecondary} onClick={() => dispatch(closeViewProject())}>
          Close
        </button>
        <button className={styles.btnPrimary} onClick={() => {
          dispatch(closeViewProject());
          dispatch(openEditProject());
        }}>
          Edit Project
        </button>
      </div>
    </Modal>
  );
}

// ===== Edit Project Modal =====
export function EditProjectModal() {
  const dispatch = useDispatch();
  const open = useSelector(s => s.ui.editProjectModalOpen);
  const meta = useSelector(s => s.project.meta);
  const project = useSelector(s => s.project.current);

  const [name, setName] = useState(meta?.name || '');
  const [tags, setTags] = useState(meta?.tags || '');
  const [description, setDescription] = useState(meta?.description || '');

  useEffect(() => {
    if (open) {
      setName(meta?.name || '');
      setTags(meta?.tags || '');
      setDescription(meta?.description || '');
    }
  }, [open, meta]);

  async function handleSave() {
    if (project?.id) {
      await dispatch(updateProjectMeta({
        projectId: project.id,
        meta: { name, tags, description }
      }));
    } else {
      // No project yet — just update local
      dispatch(setMetaField({ key: 'name', value: name }));
      dispatch(setMetaField({ key: 'tags', value: tags }));
      dispatch(setMetaField({ key: 'description', value: description }));
    }
    dispatch(closeEditProject());
  }

  return (
    <Modal open={open} onClose={() => dispatch(closeEditProject())} title="Edit Project">
      <div className={styles.formGroup}>
        <label className={styles.label}>Project Name</label>
        <input
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className={styles.formGroup}>
        <label className={styles.label}>Tags (comma-separated)</label>
        <input
          className={styles.input}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="ai, 5nm, startup"
        />
      </div>
      <div className={styles.formGroup}>
        <label className={styles.label}>Description</label>
        <textarea
          className={styles.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.btnSecondary} onClick={() => dispatch(closeEditProject())}>
          Cancel
        </button>
        <button className={styles.btnPrimary} onClick={handleSave}>
          Save Changes
        </button>
      </div>
    </Modal>
  );
}

// ===== Settings Modal =====
export function SettingsModal() {
  const dispatch = useDispatch();
  const open = useSelector(s => s.ui.settingsModalOpen);

  return (
    <Modal open={open} onClose={() => dispatch(closeSettings())} title="Settings">
      <div className={styles.settingsGrid}>
        <button
          className={styles.settingsCard}
          onClick={() => {
            dispatch(closeSettings());
            dispatch(openViewProject());
          }}
        >
          <div className={styles.settingsIcon}>👁</div>
          <div className={styles.settingsTitle}>View Project</div>
          <div className={styles.settingsSub}>See all project details, inputs, and results</div>
        </button>

        <button
          className={styles.settingsCard}
          onClick={() => {
            dispatch(closeSettings());
            dispatch(openEditProject());
          }}
        >
          <div className={styles.settingsIcon}>✏</div>
          <div className={styles.settingsTitle}>Edit Project</div>
          <div className={styles.settingsSub}>Change name, tags, or description</div>
        </button>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Preferences</div>
        <div className={styles.prefRow}>
          <label>
            <input type="checkbox" defaultChecked /> Auto-save inputs
          </label>
        </div>
        <div className={styles.prefRow}>
          <label>
            <input type="checkbox" defaultChecked /> Show AI insights automatically
          </label>
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.btnSecondary} onClick={() => dispatch(closeSettings())}>
          Close
        </button>
      </div>
    </Modal>
  );
}

// ===== Helpers =====
function Row({ label, value }) {
  return (
    <div className={styles.row}>
      <span className={styles.rowLabel}>{label}</span>
      <span className={styles.rowValue}>{value}</span>
    </div>
  );
}
