// ============================================
// FILE: src/store/ReduxProvider.jsx
// ACTION: Replace existing file
// PURPOSE: Wraps app with Redux store + auto-login on mount
// ============================================

'use client';

import { Provider } from 'react-redux';
import { store } from './index';
import { useAutoLogin } from '@/hooks/useAutoLogin';

function AuthBootstrap({ children }) {
  useAutoLogin();
  return children;
}

export default function ReduxProvider({ children }) {
  return (
    <Provider store={store}>
      <AuthBootstrap>{children}</AuthBootstrap>
    </Provider>
  );
}
