import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  loginService,
  logoutService,
  getMeService,
  updatePortalProfileService,
} from "./authService";

const getErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message ||
  error?.data?.message ||
  error?.message ||
  fallback;

export const login = createAsyncThunk(
  "auth/login",
  async (payload, thunkAPI) => {
    try {
      return await loginService(payload);
    } catch (error) {
      return thunkAPI.rejectWithValue({
        status: error.status,
        message: getErrorMessage(error, "Login failed"),
      });
    }
  }
);

export const getMe = createAsyncThunk("auth/getMe", async (_, thunkAPI) => {
  try {
    return await getMeService();
  } catch (error) {
    return thunkAPI.rejectWithValue({
      status: error.status,
      message: getErrorMessage(error, "Session expired"),
    });
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, thunkAPI) => {
  try {
    await logoutService();

    return true;
  } catch (error) {
    return thunkAPI.rejectWithValue({
      status: error.status,
      message: getErrorMessage(error, "Logout failed"),
    });
  }
});

export const updatePortalProfile = createAsyncThunk(
  "auth/updatePortalProfile",
  async (payload, thunkAPI) => {
    try {
      return await updatePortalProfileService(payload);
    } catch (error) {
      return thunkAPI.rejectWithValue({
        status: error.status,
        message: getErrorMessage(error, "Profile update failed"),
      });
    }
  },
);

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  submitting: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {},

  extraReducers: (builder) => {
    builder

      // Login
      .addCase(login.pending, (state) => {
        state.loading = false;
        state.submitting = true;
        state.error = null;
      })

      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.submitting = false;

        const userData =
          action.payload?.data?.user || action.payload?.data;

        state.user = userData;

        state.isAuthenticated = true;

        if (userData?.role) {
          localStorage.setItem("role", userData.role);
        }
      })

      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.submitting = false;
        state.user = null;
        state.isAuthenticated = false;

        state.error = action.payload?.message || "Login Failed";
      })

      // Get Me
      .addCase(getMe.pending, (state) => {
        if (!state.user) {
          state.loading = true;
        }
        state.error = null;
      })

      .addCase(getMe.fulfilled, (state, action) => {
        const userData =
          action.payload?.data?.user || action.payload?.data;

        state.user = userData;

        state.loading = false;
        state.isAuthenticated = true;

        if (userData?.role) {
          localStorage.setItem("role", userData.role);
        }
      })

      .addCase(getMe.rejected, (state) => {
        state.user = null;
        state.loading = false;
        state.submitting = false;
        state.isAuthenticated = false;
        localStorage.removeItem("role");
      })

      // Update Portal Profile
      .addCase(updatePortalProfile.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })

      .addCase(updatePortalProfile.fulfilled, (state, action) => {
        const userData =
          action.payload?.data?.user || action.payload?.data;

        state.user = userData;
        state.submitting = false;
        state.isAuthenticated = true;

        if (userData?.role) {
          localStorage.setItem("role", userData.role);
        }
      })

      .addCase(updatePortalProfile.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload?.message || "Profile update failed";
      })

      // Logout
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })

      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.submitting = false;
        state.error = null;
      })

      .addCase(logout.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.submitting = false;
        localStorage.removeItem("role");
      });
  },
});

export default authSlice.reducer;
