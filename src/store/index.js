// ============================================
// FILE: src/store/index.js
// ACTION: Verify existing file matches this (already should)
// PURPOSE: Combine all Redux slices
// ============================================

import { configureStore } from '@reduxjs/toolkit';
import projectReducer from './projectSlice';
import resultsReducer from './resultsSlice';
import chatReducer from './chatSlice';
import authReducer from './authSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    project: projectReducer,
    results: resultsReducer,
    chat: chatReducer,
    auth: authReducer,
    ui: uiReducer
  }
});

