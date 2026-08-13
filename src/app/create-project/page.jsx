'use client';

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { createProject, setMetaField } from '@/store/projectSlice';
import AppShell from '@/components/AppShell';
import styles from './page.module.scss';

export default function CreateProjectPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const loading = useSelector(s => s.project.loading);
  const error = useSelector(s => s.project.error);

  const [name, setName] = useState('');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;

    // One-click create: dispatch, await, redirect on success
    const result = await dispatch(createProject({
      meta: { name: name.trim(), tags: tags.trim(), description: description.trim() }
    }));

    if (createProject.fulfilled.match(result)) {
      const projectId = result.payload.id;
      router.push(`/project/${projectId}/inputs`);
    }
  }

  function handleQuickCreate() {
    // One-click with default name if empty
    if (!name.trim()) setName('Untitled Project');
    setTimeout(() => {
      document.getElementById('create-form')?.requestSubmit();
    }, 0);
  }

  return (
    <AppShell pageTitle="Create Project">
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.headerIcon}>📋</div>
            <h1 className={styles.title}>Create a New Project</h1>
            <p className={styles.subtitle}>
              Set up a chip cost analysis project. You can update details later.
            </p>
          </div>

          <form id="create-form" onSubmit={handleCreate} className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>Project Name <span className={styles.required}>*</span></label>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. AI Accelerator - Q1 2026"
                autoFocus
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Tags <span className={styles.optional}>(optional)</span></label>
              <input
                className={styles.input}
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="ai, 5nm, startup"
              />
              <div className={styles.hint}>Comma-separated. Used to filter your projects list.</div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Description <span className={styles.optional}>(optional)</span></label>
              <textarea
                className={styles.textarea}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Notes for your team..."
              />
            </div>

            {error && (
              <div className={styles.error}>Error: {error}</div>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.btnSecondary}
                onClick={handleQuickCreate}
                disabled={loading}
              >
                Quick Create
              </button>
              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={loading || !name.trim()}
              >
                {loading ? 'Creating...' : 'Create Project →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
