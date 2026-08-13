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
  packageType: 'cowos',
  sellingPrice: 500,
  cellLibraryMode: 'standard', // 'standard' | 'optimized' — which side (Conventional vs Titan Tecton) drives the headline totals
  titanTecton: {
    loadedSalaryPerYear: 375000, // fully-loaded $/engineer/yr — drives every labor cost directly (no region lookup)
    activities: {
      architecture: { team: 5, months: 3 },
      rtlDesign: { team: 15, months: 8 },
      integration: { team: 4, months: 4 },
      otherEngineering: { team: 4, months: 4 }
    },
    layoutGeneration: {
      cellsInLibrary: 100, // informational — size of the cell library
      totalLayoutsNeeded: 500000,
      titanLayoutsGenerated: 500000,
      titanHoursTaken: 6,
      titanEngineers: 2,
      convLayoutsPerEngineerDay: 10,
      convTeamSize: 40
    },
    eda: {
      ratePerSeatPerYear: 200000,
      conventional: { seats: 24, months: 24 },
      titan: { seats: 2, months: 2 }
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
