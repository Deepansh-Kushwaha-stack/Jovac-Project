import { configureStore } from "@reduxjs/toolkit";
import authSlice from './slices/authSlice'
import jobsSlice from './slices/jobsSlice'
import userSlice from './slices/usersSlice';
const store = configureStore({
    reducer: {
        auth: authSlice,
        user: userSlice,
        jobs: jobsSlice,
    }
});

export default store;