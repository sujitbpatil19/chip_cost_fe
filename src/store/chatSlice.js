import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { copilotApi } from '@/api/copilotApi';

export const sendMessage = createAsyncThunk(
  'chat/send',
  async ({ query, projectState, results, projectId }, { rejectWithValue }) => {
    try {
      const data = await copilotApi.query({ query, projectState, results, projectId });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || err.message);
    }
  }
);

const initialState = {
  open: true,           // panel open/closed
  messages: [
    {
      role: 'assistant',
      content: "Hi! I'm your Chip Cost Copilot. Ask me anything about your project cost, node choice, or how to reduce your bill."
    }
  ],
  sending: false,
  error: null
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    toggleChat(state) {
      state.open = !state.open;
    },
    openChat(state) {
      state.open = true;
    },
    closeChat(state) {
      state.open = false;
    },
    addUserMessage(state, action) {
      state.messages.push({ role: 'user', content: action.payload, timestamp: Date.now() });
    },
    clearMessages(state) {
      state.messages = [initialState.messages[0]];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.sending = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sending = false;
        state.messages.push({
          role: 'assistant',
          content: action.payload.response,
          sources: action.payload.sources || [],
          timestamp: Date.now()
        });
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sending = false;
        state.messages.push({
          role: 'assistant',
          content: 'Sorry, I hit an error. Try again in a moment.',
          error: true
        });
      });
  }
});

export const { toggleChat, openChat, closeChat, addUserMessage, clearMessages } = chatSlice.actions;
export default chatSlice.reducer;
