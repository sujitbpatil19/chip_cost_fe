import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  profileMenuOpen: false,
  settingsModalOpen: false,
  editProjectModalOpen: false,
  viewProjectModalOpen: false,
  activeTab: 'results' // 'results' | 'costCharts' | 'cellLibrary'
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleProfileMenu(state) {
      state.profileMenuOpen = !state.profileMenuOpen;
    },
    closeProfileMenu(state) {
      state.profileMenuOpen = false;
    },
    openSettings(state) {
      state.settingsModalOpen = true;
      state.profileMenuOpen = false;
    },
    closeSettings(state) {
      state.settingsModalOpen = false;
    },
    openEditProject(state) {
      state.editProjectModalOpen = true;
      state.settingsModalOpen = false;
      state.profileMenuOpen = false;
    },
    closeEditProject(state) {
      state.editProjectModalOpen = false;
    },
    openViewProject(state) {
      state.viewProjectModalOpen = true;
      state.settingsModalOpen = false;
      state.profileMenuOpen = false;
    },
    closeViewProject(state) {
      state.viewProjectModalOpen = false;
    },
    setActiveTab(state, action) {
      state.activeTab = action.payload;
    }
  }
});

export const {
  toggleProfileMenu, closeProfileMenu,
  openSettings, closeSettings,
  openEditProject, closeEditProject,
  openViewProject, closeViewProject,
  setActiveTab
} = uiSlice.actions;

export default uiSlice.reducer;
