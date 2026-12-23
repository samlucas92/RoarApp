import { api } from './client';

export const registerAccount = (body: { name: string; email: string; password: string }) =>
	api<{ message: string }, typeof body>('/account/register', { method: 'POST', body });

export const loginAccount = (body: { email: string; password: string }) =>
	api<void, typeof body>('/account/login', { method: 'POST', body });

export const verifyAccountEmail = (token: string) =>
	api<void, { token: string }>('/account/verify-email', { method: 'POST', body: { token } });

export const resendVerification = (email: string) =>
	api<{ message: string }, { email: string }>('/account/verification', { method: 'POST', body: { email } });

export const signOutAccount = () => api('/account/sign-out', { method: 'POST' });
