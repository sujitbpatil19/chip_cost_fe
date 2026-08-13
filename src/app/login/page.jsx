// ============================================
// FILE: src/app/login/page.jsx
// ACTION: Create new file
// PURPOSE: Login/register page (optional — auto-login handles hackathon case)
// ============================================

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import styles from './page.module.scss';

export default function LoginPage() {
  const router = useRouter();
  const { login, register, loading, error, isAuthenticated } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated) router.push('/create-project');
  }, [isAuthenticated, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (mode === 'login') {
      await login(email, password);
    } else {
      await register(email, password);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoMain}>CHIP</span>
            <span className={styles.logoBadge}>COST</span>
          </div>
          <div className={styles.subtitle}>
            {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              className={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              className={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className={styles.error}>{error}</div>
          )}

          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={loading}
          >
            {loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>

          <div className={styles.switchMode}>
            {mode === 'login' ? (
              <>Don't have an account? <button type="button" onClick={() => setMode('register')}>Sign up</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => setMode('login')}>Sign in</button></>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
