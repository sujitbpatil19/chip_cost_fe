import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { calcApi } from '@/api/calcApi';

// ===== Async Thunks =====

export const calculateResults = createAsyncThunk(
  'results/calculate',
  async (inputs, { rejectWithValue }) => {
    try {
      const data = await calcApi.compute(inputs);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

export const calculateCellLibraryImpact = createAsyncThunk(
  'results/cellLibraryImpact',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await calcApi.cellLibraryImpact(payload);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// ===== Slice =====

const initialState = {
  outputs: null,
  cellLibraryImpact: null,
  loading: false,
  error: null
};

const resultsSlice = createSlice({
  name: 'results',
  initialState,
  reducers: {
    clearResults(state) {
      state.outputs = null;
      state.cellLibraryImpact = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(calculateResults.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(calculateResults.fulfilled, (state, action) => {
        state.loading = false;
        state.outputs = action.payload.outputs || action.payload;
      })
      .addCase(calculateResults.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(calculateCellLibraryImpact.fulfilled, (state, action) => {
        state.cellLibraryImpact = action.payload;
      });
  }
});

export const { clearResults } = resultsSlice.actions;
export default resultsSlice.reducer;
