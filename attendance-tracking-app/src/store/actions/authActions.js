import { createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

// Async thunk pentru login
export const loginUser = createAsyncThunk(
	'auth/login',
	async ({ email, password }, thunkAPI) => {
		try {
			return await authService.login(email, password);
		} catch (error) {
			const message =
				(error.response && error.response.data && error.response.data.message) ||
				error.message ||
				'Autentificare eșuată';
			return thunkAPI.rejectWithValue(message);
		}
	}
);

// Async thunk pentru logout
export const logoutUser = createAsyncThunk('auth/logout', async () => {
	await authService.logout();
	return true;
});
