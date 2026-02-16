import { createSlice, isAction } from '@reduxjs/toolkit'
import axios from 'axios';
import { USER_API_END_POINT, USER_API_END_POINT2 } from '../../utils/constant';

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        loading: false,
        user: {},
        error: null,
        message: null,
        // isAuthenticated: false
    },
    reducers: {
        registerRequest: (state, action) => {
            state.loading = true;
            state.isAuthenticated = false;
            state.user = {};
            state.error = null;
            state.message = null;
        },
        registerSuccess: (state, action) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.error = null;
            state.message = action.payload.message;
        },
        registerFailure: (state, action) => {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = {};
            state.error = action.payload;
            state.message = null;
        },
        loginRequest: (state, action) => {
            state.loading = true;
            state.isAuthenticated = false;
            state.user = {};
            state.error = null;
            state.message = null;
        },
        loginSuccess: (state, action) => {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.error = null;
            state.message = action.payload.message;
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = {};
            state.error = action.payload;
            state.message = null;
        },
        logoutRequest: (state, action) => {
            state.loading = true;
            state.isAuthenticated = true;
            state.user = state.user;
            state.error = null;
            state.message = null;
        },
        logoutSuccess(state, action) {
            state.isAuthenticated = false;
            state.user = {};
            state.error = null;
        },
        logoutFailed(state, action) {
            state.loading = false;
            state.isAuthenticated = state.isAuthenticated;
            state.user = state.user;
            state.error = action.payload;
        },
        loadUserRequest: (state, action) => {
            state.loading = true;
            state.isAuthenticated = false;
            state.user = {};
            state.error = null;
        },
        loadUserSuccess(state, action) {
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload;
            state.error = null;
        },
        loadUserFailed(state, action) {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = {};
            state.error = action.payload;
        },
        clearAllErrors: (state, action) => {
            state.error = null;
            state.user = state.user;
        }
    }
}
)

export const register = (data) => async (dispatch) => {
    dispatch(authSlice.actions.registerRequest());
    try {
        const response = await axios.post(`${USER_API_END_POINT}/register`, data, {
            withCredentials: true,
            headers: {
                "Content-Type": "application/json"
            }
        });
        dispatch(authSlice.actions.registerSuccess(response.data));
        dispatch(authSlice.actions.clearAllErrors());
    } catch (error) {
        dispatch(authSlice.actions.registerFailure(error.response.data.message));
    }
};

export const login = (data) => async (dispatch) => {
    dispatch(authSlice.actions.loginRequest());

    try {
        const response = await axios.post(`${USER_API_END_POINT}/login`, data, {
            withCredentials: true,
            headers: {
                "Content-Type": "application/json"
            }
        });
        dispatch(authSlice.actions.loginSuccess(response.data));
        dispatch(authSlice.actions.clearAllErrors());
    } catch (error) {
        dispatch(authSlice.actions.loginFailure(error.response.data.message));
    }
};

export const getUser = () => async (dispatch) => {
    dispatch(authSlice.actions.loadUserRequest());
    try {
        const response = await axios.get(`${USER_API_END_POINT2}/me`, {
            withCredentials: true,
        });
        dispatch(authSlice.actions.loadUserSuccess(response.data));
        dispatch(authSlice.actions.clearAllErrors());
    } catch (error) {
        dispatch(authSlice.actions.loadUserFailed(error.response.data.message));
    }
}

export const logout = () => async (dispatch) => {
    try {
        const response = await axios.get(`${USER_API_END_POINT}/logout`, {
            withCredentials: true,
        });
        dispatch(authSlice.actions.logoutSuccess());
        dispatch(authSlice.actions.clearAllErrors());
    } catch (error) {
        dispatch(authSlice.actions.logoutFailed(error.response.data.message));
    }
}

export const clearAllAuthErrors = () => (dispatch) => {
    dispatch(authSlice.actions.clearAllErrors());
}

export default authSlice.reducer;