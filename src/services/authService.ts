import api from './api';
import type { ApiResponse, AuthResponse, LoginCredentials, SignupCredentials, User } from '../types';

export const authService = {
  // Sign up
  async signup(credentials: SignupCredentials): Promise<AuthResponse> {
    const formData = new FormData();
    formData.append('email', credentials.email);
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    if (credentials.bio) {
      formData.append('bio', credentials.bio);
    }

    if (credentials.profile_photo) {
      formData.append('profile_photo', credentials.profile_photo);
    }

    if (credentials.background_photo) {
      formData.append('background_photo', credentials.background_photo);
    }

    const response = await api.post<ApiResponse<AuthResponse>>('/auth/signup', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data!;
  },

  // Login
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', credentials);
    return response.data.data!;
  },

  // Logout
  async logout(): Promise<void> {
    await api.post('/auth/logout');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    await api.post('/auth/forgot-password', { email });
  },

  // Reset password
  async resetPassword(token: string, newPassword: string): Promise<void> {
    await api.put('/auth/reset-password', {
      token,
      new_password: newPassword,
    });
  },

  // Verify email
  async verifyEmail(token: string): Promise<User> {
    const response = await api.get<ApiResponse<{ user: User }>>(`/auth/verify-email/${token}`);
    return response.data.data!.user;
  },

  // Refresh token
  async refreshToken(refreshTokenValue: string): Promise<{ access_token: string; refresh_token: string }> {
    const accessToken = localStorage.getItem('accessToken');
    const response = await api.post<ApiResponse<{ access_token: string; refresh_token: string }>>('/auth/refresh-token', {
      access_token: accessToken,
      refresh_token: refreshTokenValue,
    });
    return response.data.data!;
  },

  // Google OAuth
  async googleAuth(token: string): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/google', { token });
    return response.data.data!;
  },
};
