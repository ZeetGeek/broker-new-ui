import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { ApiError } from "@/lib/api/client";
import { dashboardApi, type DashboardResponse } from "@/lib/api/dashboard";
import { isMockMode, MOCK_PROFILE } from "@/lib/api/mock-mode";
import { profileApi, type UserProfile } from "@/lib/api/profile";
import { simulateTestRequest } from "@/lib/testing/test-network";

type DashboardState = {
    data: DashboardResponse | null;
    profile: UserProfile | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    requestId: string | null;
};

const initialState: DashboardState = {
    data: null,
    profile: null,
    status: "idle",
    error: null,
    requestId: null,
};

export const fetchBrokerDashboard = createAsyncThunk(
    "dashboard/fetchBroker",
    async (_options: { background?: boolean } | undefined, { rejectWithValue }) => {
        try {
            if (isMockMode()) {
                await simulateTestRequest();
                return { data: null, profile: MOCK_PROFILE };
            }
            // The profile only feeds the header and working areas: if it fails,
            // keep the dashboard and whatever profile is already on screen.
            const [data, profile] = await Promise.all([
                dashboardApi.get(),
                profileApi.get().catch(() => null),
            ]);
            return { data, profile };
        } catch (err) {
            if (err instanceof ApiError) {
                return rejectWithValue(err.message);
            }
            return rejectWithValue(err instanceof Error ? err.message : "Failed to load dashboard");
        }
    },
);

const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        /**
         * Replace the cached profile after the user edits it.
         *
         * The profile lives in this slice because the dashboard fetches it
         * alongside its own data, and the portal header reads it for the name
         * and avatar. Without this, saving the profile would leave the header
         * showing the old name until a full reload.
         */
        setProfile(state, action: PayloadAction<UserProfile>) {
            state.profile = action.payload;
        },
        resetDashboard(state) {
            state.data = null;
            state.profile = null;
            state.status = "idle";
            state.error = null;
            state.requestId = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchBrokerDashboard.pending, (state, action) => {
                state.requestId = action.meta.requestId;
                if (!action.meta.arg?.background || state.status !== "succeeded")
                    state.status = "loading";
                state.error = null;
            })
            .addCase(fetchBrokerDashboard.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                state.status = "succeeded";
                state.data = action.payload.data;
                state.profile = action.payload.profile ?? state.profile;
                state.error = null;
            })
            .addCase(fetchBrokerDashboard.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return;
                if (action.meta.arg?.background && state.status === "succeeded") return;
                state.status = "failed";
                state.error =
                    (typeof action.payload === "string" ? action.payload : null) ||
                    action.error.message ||
                    "Failed to load dashboard";
            });
    },
});

export const { resetDashboard, setProfile } = dashboardSlice.actions;
export default dashboardSlice.reducer;
