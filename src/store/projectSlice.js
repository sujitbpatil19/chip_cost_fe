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

const DEFAULT_ACTIVITIES = [
  {
    key: 'architecture',
    label: 'Architecture',
    category: 'design',
    conventional: { team: 5, duration: 3, unit: 'months' },
    titan: { team: 5, duration: 3, unit: 'months' }
  },
  {
    key: 'rtlDesign',
    label: 'RTL Design',
    category: 'design',
    conventional: { team: 15, duration: 8, unit: 'months' },
    titan: { team: 15, duration: 8, unit: 'months' }
  },
  {
    key: 'layoutGeneration',
    label: 'Layout Generation (LVS/DRC-clean)',
    category: 'verification',
    type: 'throughput',
    // Titan Tecton benchmark: a 100-cell library generates 500,000 LVS/DRC-clean
    // layouts in 6 hours. Conventional throughput/engineer is an industry-standard
    // placeholder (semi-manual layout with DRC/LVS closure) — edit as real data comes in.
    cellsInLibrary: 100,
    totalLayouts: 500000,
    titanLayoutsGenerated: 500000,
    titanHoursTaken: 6,
    titanTeamSize: 2,
    conventionalThroughputPerEngineerPerDay: 10,
    conventionalTeamSize: 40
  },
  {
    key: 'integration',
    label: 'Integration',
    category: 'integration',
    conventional: { team: 4, duration: 4, unit: 'months' },
    titan: { team: 4, duration: 4, unit: 'months' }
  },
  {
    key: 'otherEngineering',
    label: 'Other Engineering',
    category: 'design',
    conventional: { team: 4, duration: 4, unit: 'months' },
    titan: { team: 4, duration: 4, unit: 'months' }
  }
];

const defaultInputs = {
  node: '5nm',
  areaMm2: 400,
  category: 'ai',
  volume: 100000,
  teamSize: 40,
  region: 'us_sv',
  designMonths: 24,
  packageType: 'cowos',
  sellingPrice: 500,
  titan: {
    activities: DEFAULT_ACTIVITIES,
    edaConventional: { seats: 24, months: 24, annualPerSeat: 200000 },
    edaTitan: { seats: 2, months: 2, annualPerSeat: 200000 },
    ipLicense: 500000,
    titanReplacesIp: false,
    ipLicenseReplacementValue: 0,
    titanToolCost: 500000,
    contingencyPct: 0.15,
    loadedSalaryPerYear: 375000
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
    setTitanField(state, action) {
      const { field, value } = action.payload;
      state.inputs.titan[field] = value;
    },
    setTitanEdaField(state, action) {
      const { side, field, value } = action.payload; // side: 'edaConventional' | 'edaTitan'
      state.inputs.titan[side][field] = value;
    },
    setTitanActivityField(state, action) {
      const { key, side, field, value } = action.payload; // side: 'conventional' | 'titan'
      const activity = state.inputs.titan.activities.find(a => a.key === key);
      if (activity) activity[side][field] = value;
    },
    setTitanThroughputField(state, action) {
      // For throughput-type activities: flat fields like totalLayouts, titanHoursTaken, etc.
      const { key, field, value } = action.payload;
      const activity = state.inputs.titan.activities.find(a => a.key === key);
      if (activity) activity[field] = value;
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

export const {
  setMetaField, setInputField, resetProject, clearError,
  setTitanField, setTitanEdaField, setTitanActivityField, setTitanThroughputField
} = projectSlice.actions;
export default projectSlice.reducer;
