import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  status: false,
  user: null,
  // Kept as null for compatibility with existing components/services that
  // still pass state.auth.accessToken. Authentication is cookie-based.
  accessToken: null,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action) => {
      state.status = true;
      state.user = action.payload.user || action.payload;
      state.accessToken = null;
      state.initialized = true;
    },
    logout: (state) => {
      state.status = false;
      state.user = null;
      state.accessToken = null;
      state.initialized = true;
    },
    setInitialized: (state) => {
      state.initialized = true;
    },
    updateUser: (state, action) => {
      state.user = action.payload;
      state.status = Boolean(action.payload);
      state.initialized = true;
    },
    // Compatibility action: token values are deliberately not persisted.
    setAccessToken: (state) => {
      state.accessToken = null;
    },
  },
});

export const { login, logout, setInitialized, updateUser, setAccessToken } =
  authSlice.actions;
export default authSlice.reducer;
