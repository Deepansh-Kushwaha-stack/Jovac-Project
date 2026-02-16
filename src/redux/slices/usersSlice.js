import { createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { USER_API_END_POINT2 } from '../../utils/constant';
const userSlice = createSlice({
    name: 'user',
    initialState: {
        users: {},
        loading: false,
        error: null,
        message: null,
        isUpdated: false,
        isAuthenticated: false,
    },
    reducers: {
        fetchUsersStart(state, action) {
            state.loading = true;
            state.error = null;
            state.isAuthenticated = false;
            state.users = {};
        },
        fetchUsersSuccess(state, action) {
            state.loading = false;
            state.users = action.payload;
            state.isAuthenticated = true;
            state.error = null;
        },
        fetchUsersFailure(state, action) {
            state.loading = false;
            state.isAuthenticated = false;
            state.users = {};
            state.error = action.payload;
        },
        clearAllErrors(state, action) {
            state.error = null;
            state.message = null;
        }
    }
});

export const getUser = () => async (dispatch) => {
    dispatch(userSlice.actions.fetchUsersStart());
    try {
        const response = await axios.get(`${USER_API_END_POINT2}/profile`, {
            withCredentials: true,
        });
        dispatch(userSlice.actions.fetchUsersSuccess(response.data)); dispatch(userSlice.actions.clearAllErrors());

    } catch (error) {
        dispatch(userSlice.actions.fetchUsersFailure(error.response.data.message));
    }
}

export default userSlice.reducer;