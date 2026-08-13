'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import {
  toggleProfileMenu, closeProfileMenu, openSettings,
  openEditProject, openViewProject
} from '@/store/uiSlice';
import styles from './Header.module.scss';

export default function Header({ pageTitle }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const menuOpen = useSelector(s => s.ui.profileMenuOpen);
  const projectName = useSelector(s => s.project.meta?.name || s.project.current?.meta?.name);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        dispatch(closeProfileMenu());
      }
    }
    if (menuOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen, dispatch]);

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.logo} onClick={() => router.push('/create-project')}>
          <span className={styles.logoMain}>CHIP</span>
          <span className={styles.logoBadge}>COST</span>
        </div>
        <div className={styles.product}>AI Cost Estimator</div>
      </div>

      <div className={styles.center}>
        {pageTitle && <span className={styles.pageTitle}>{pageTitle}</span>}
      </div>

      <div className={styles.right}>
        {projectName && <span className={styles.projectName}>{projectName}</span>}

        <div className={styles.profileWrap} ref={menuRef}>
          <button
            className={styles.profileBtn}
            onClick={() => dispatch(toggleProfileMenu())}
          >
            <span className={styles.userName}>SUJIT01</span>
            <span className={styles.avatar}>👤</span>
            <span className={styles.caret}>▾</span>
          </button>

          {menuOpen && (
            <div className={styles.menu}>
              <button
                className={styles.menuItem}
                onClick={() => dispatch(openViewProject())}
              >
                <span className={styles.menuIcon}>👁</span>
                View Project
              </button>
              <button
                className={styles.menuItem}
                onClick={() => dispatch(openSettings())}
              >
                <span className={styles.menuIcon}>⚙</span>
                Settings
              </button>
              <div className={styles.menuDivider} />
              <button
                className={styles.menuItem}
                onClick={() => router.push('/create-project')}
              >
                <span className={styles.menuIcon}>➕</span>
                New Project
              </button>
              <button
                className={styles.menuItem}
                onClick={() => alert('Logout wired to API later')}
              >
                <span className={styles.menuIcon}>↪</span>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
