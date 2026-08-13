// ============================================
// FILE: src/hooks/useAuth.js
// ACTION: Create new file
// PURPOSE: Convenience hook for auth actions in any component
// ============================================

'use client';

import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser, logout } from '@/store/authSlice';

export function useAuth() {
  const dispatch = useDispatch();
  const { user, token, loading, error } = useSelector(s => s.auth);

  return {
    user,
    token,
    isAuthenticated: !!token,
    loading,
    error,
    login: (email, password) => dispatch(loginUser({ email, password })),
    register: (email, password) => dispatch(registerUser({ email, password })),
    logout: () => dispatch(logout())
  };
}
