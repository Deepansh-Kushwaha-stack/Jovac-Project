import { createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const jobsSlice = createSlice({
    name: 'jobs',
    initialState: {
        jobs: [],
        loading: false,
        error: null,
        message: null,
        singalJob: {},
        myjobs: []
    },
    reducers: {
        requestForAllJobs(state, action) {
            state.loading = true;
            state.error = null;
        },
        successForAllJobs(state, action) {
            state.loading = false;
            state.jobs = action.payload;
            state.error = null;
        },
        failureForAllJobs(state, action) {
            state.loading = false;
            state.error = action.payload;
        },
        clearAllErrors(state, action) {
            state.error = null;
            state.jobs = state.jobs;
        },
        resetJobSlice(state, action) {
            state.jobs = state.jobs;
            state.loading = false;
            state.error = null;
            state.message = null;
            state.singalJob = {};
            state.myjobs = state.myjobs;
        }
    }
});

export const { fetchJobsStart, fetchJobsSuccess, fetchJobsFailure } = jobsSlice.actions;

export const fetchJobs = (data) => async (dispatch) => {
    dispatch(jobsSlice.actions.requestForAllJobs());
    try {
        const response = await axios.post("https://localhost:5000/api/jobs", data, {
            withCredentials: true,
            headers: {
                "content-type": "multipart/form-data"
            }
        });
        dispatch(jobsSlice.actions.successForAllJobs(response.data));
        dispatch(jobsSlice.actions.clearAllErrors());
    } catch (error) {
        dispatch(jobsSlice.actions.failureForAllJobs(error.response.data.message));
    }
};
export const clearAllJobsErrors = () => (dispatch) => {
    dispatch(jobsSlice.actions.clearAllErrors());
};

export default jobsSlice.reducer;
