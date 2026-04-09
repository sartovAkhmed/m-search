import api from './api';
import type { AuthTokenResponse, RegisterRequest, LoginRequest, VerifyRequest, UserProfile } from '@/types';

/** Register a new user */
export async function register(data: RegisterRequest): Promise<void> {
  await api.post('/api/auth/register', data);
}

/** Verify email with 6-digit code */
export async function verifyEmail(data: VerifyRequest): Promise<void> {
  await api.post('/api/auth/verify', data);
}

/** Login and receive JWT token */
export async function login(data: LoginRequest): Promise<AuthTokenResponse> {
  const response = await api.post<AuthTokenResponse>('/api/auth/login', data);
  return response.data;
}

/** Get current user profile (requires auth) */
export async function getProfile(): Promise<UserProfile> {
  const response = await api.get<UserProfile>('/api/profile');
  return response.data;
}

/** Request password reset code */
export async function forgotPassword(email: string): Promise<void> {
  await api.post('/api/auth/forgot-password', { email });
}
