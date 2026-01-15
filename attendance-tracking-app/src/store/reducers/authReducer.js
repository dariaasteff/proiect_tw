import { createSlice } from '@reduxjs/toolkit';
import { loginUser, logoutUser } from '../actions/authActions';

const initialToken = localStorage.getItem('token');
const initialRole = localStorage.getItem('role');
const initialUserId = localStorage.getItem('userId');

const initialState = {
	token: initialToken || null,
	role: initialRole || null,
	userId: initialUserId || null,
	isLoading: false,
	isError: false,
	isSuccess: false,
	message: '',
};

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		reset: (state) => {
			state.isLoading = false;
			state.isError = false;
			state.isSuccess = false;
			state.message = '';
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(loginUser.pending, (state) => {
				state.isLoading = true;
				state.isError = false;
				state.message = '';
			})
			.addCase(loginUser.fulfilled, (state, action) => {
				state.isLoading = false;
				state.isSuccess = true;
				state.token = action.payload.token;
				state.role = action.payload.role;
				state.userId = action.payload.userId || null;
				localStorage.setItem('token', action.payload.token);
				localStorage.setItem('role', action.payload.role);
				if (action.payload.userId) {
					localStorage.setItem('userId', action.payload.userId);
				}
			})
			.addCase(loginUser.rejected, (state, action) => {
				state.isLoading = false;
				state.isError = true;
				state.message = action.payload || 'Autentificare eșuată';
				state.token = null;
				state.role = null;
				state.userId = null;
			})
			.addCase(logoutUser.fulfilled, (state) => {
				state.token = null;
				state.role = null;
				state.userId = null;
				state.isSuccess = false;
				state.isError = false;
				state.message = '';
			});
	},
});

export const { reset } = authSlice.actions;

export default authSlice.reducer;
