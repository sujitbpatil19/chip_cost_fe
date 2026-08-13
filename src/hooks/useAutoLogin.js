// ============================================
// FILE: src/hooks/useAutoLogin.js
// ACTION: Create new file
// PURPOSE: Auto-create a demo user for hackathon so
//          demos don't require manual signup
// ============================================

'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser } from '@/store/authSlice';

const DEMO_USER = {
  email: 'demo@chipcost.ai',
  password: 'ChipCostDemo2026!'
};

/**
 * Ensures a user is logged in.
 * If no token exists, tries to log in as demo user.
 * If that fails, registers demo user (first-run).
 *
 * Use in the root layout or in a top-level provider.
 */
export function useAutoLogin() {
  const dispatch = useDispatch();
  const token = useSelector(s => s.auth.token);
  const loading = useSelector(s => s.auth.loading);

  useEffect(() => {
    if (token || loading) return;

    (async () => {
      // Try login first
      const loginResult = await dispatch(loginUser(DEMO_USER));
      if (loginUser.rejected.match(loginResult)) {
        // If login failed, register (first-time)
        await dispatch(registerUser(DEMO_USER));
      }
    })();
  }, [token, loading, dispatch]);
}
