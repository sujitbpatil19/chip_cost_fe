import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { projectApi } from '@/api/projectApi';

// ===== Async Thunks (API integration) =====

export const createProject = createAsyncThunk(
  'project/create',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await projectApi.create(payload);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

export const fetchProject = createAsyncThunk(
  'project/fetch',
  async (projectId, { rejectWithValue }) => {
    try {
      const data = await projectApi.get(projectId);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

export const updateProjectInputs = createAsyncThunk(
  'project/updateInputs',
  async ({ projectId, inputs }, { rejectWithValue }) => {
    try {
      const data = await projectApi.updateInputs(projectId, inputs);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

export const updateProjectMeta = createAsyncThunk(
  'project/updateMeta',
  async ({ projectId, meta }, { rejectWithValue }) => {
    try {
      const data = await projectApi.updateMeta(projectId, meta);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// ===== Initial state =====

const defaultInputs = {
  node: '5nm',
  areaMm2: 400,
  category: 'ai',
  volume: 100000,
  packageType: 'cowos', // CoWoS/HBM — advanced packaging typical of a datacenter-class AI accelerator
  sellingPrice: 2500, // datacenter AI accelerator ASP with HBM/CoWoS packaging runs well above $500 — $500 sat below fully-loaded cost/die and made break-even impossible on either side
  cellLibraryMode: 'standard', // 'standard' | 'optimized' — which side (Conventional vs Titan Tecton) drives the headline totals; defaults to the fully-manual Conventional flow
  titanTecton: {
    loadedSalaryPerYear: 350000, // fully-loaded $/engineer/yr — drives every labor cost directly (no region lookup); mid/high end of a senior US team's base-salary-plus-load-factor range
    activities: {
      // Sized for a real 5nm/400mm² AI accelerator program, not a placeholder: an
      // explicit verification line doesn't exist in this 5-activity model, so its
      // effort is folded into Integration and Other Engineering, which is why
      // those two are staffed well above a bare bring-up team.
      architecture: { team: 8, months: 5 },
      rtlDesign: { team: 35, months: 10 },
      integration: { team: 20, months: 6 },
      otherEngineering: { team: 15, months: 5 }
    },
    layoutGeneration: {
      cellsInLibrary: 100, // informational — size of the cell library
      totalLayoutsNeeded: 50000, // this project's target: the 100-cell library itself
      titanLayoutsGenerated: 50000, // benchmark: 100 cells x 500 layouts/cell, per license
      titanHoursTaken: 6, // benchmark duration, per license
      titanEngineers: 2, // supervisors, per license
      licenses: 1, // Titan Tecton licenses purchased, run in parallel
      convLayoutsPerEngineerDay: 6, // full-custom FinFET/GAA-node layout, even on derivative drive-strength/Vt variants, still needs real per-variant DRC/LVS debug time — 10/day read as too fast
      convTeamSize: 20 // right-sized for a single 100-cell base library; 40 fit a much larger multi-thousand-cell full production library
    },
    eda: {
      ratePerSeatPerYear: 200000,
      conventional: { seats: 30, months: 30 }, // sized to the new, larger Conventional program above
      titan: { seats: 3, months: 3 }
    },
    ip: {
      licenseAmount: 500000,
      titanReplacesIP: false
    },
    contingencyPct: 15,
    titanToolLicenseCost: 500000 // added only to the Titan Tecton NRE, never netted against savings
  }
};

const initialState = {
  current: null,       // full project object once created/fetched
  meta: {              // name, tags, description
    name: '',
    tags: '',
    description: ''
  },
  inputs: defaultInputs,
  loading: false,
  error: null
};

// ===== Slice =====

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setMetaField(state, action) {
      const { key, value } = action.payload;
      state.meta[key] = value;
    },
    setInputField(state, action) {
      const { key, value } = action.payload;
      state.inputs[key] = value;
    },
    // Sets a deeply-nested field, e.g. path: ['titanTecton','activities','architecture','team']
    setNestedInputField(state, action) {
      const { path, value } = action.payload;
      let obj = state.inputs;
      for (let i = 0; i < path.length - 1; i++) {
        obj = obj[path[i]];
      }
      obj[path[path.length - 1]] = value;
    },
    resetProject(state) {
      state.current = null;
      state.meta = { name: '', tags: '', description: '' };
      state.inputs = defaultInputs;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create
      .addCase(createProject.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        if (action.payload?.meta) state.meta = action.payload.meta;
      })
      .addCase(createProject.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to create project';
      })
      // Fetch
      .addCase(fetchProject.fulfilled, (state, action) => {
        state.current = action.payload;
        if (action.payload?.meta) state.meta = action.payload.meta;
        if (action.payload?.inputs) state.inputs = action.payload.inputs;
      })
      // Update inputs
      .addCase(updateProjectInputs.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      // Update meta
      .addCase(updateProjectMeta.fulfilled, (state, action) => {
        state.current = action.payload;
        if (action.payload?.meta) state.meta = action.payload.meta;
      });
  }
});

export const { setMetaField, setInputField, setNestedInputField, resetProject, clearError } = projectSlice.actions;
export default projectSlice.reducer;
