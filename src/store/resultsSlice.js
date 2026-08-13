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

export const calculateTitanImpact = createAsyncThunk(
  'results/titanImpact',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await calcApi.titanImpact(payload);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

// ===== Slice =====

const initialState = {
  outputs: null,
  titanImpact: null,
  loading: false,
  error: null
};

const resultsSlice = createSlice({
  name: 'results',
  initialState,
  reducers: {
    clearResults(state) {
      state.outputs = null;
      state.titanImpact = null;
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
      .addCase(calculateTitanImpact.fulfilled, (state, action) => {
        state.titanImpact = action.payload;
      });
  }
});

export const { clearResults } = resultsSlice.actions;
export default resultsSlice.reducer;
