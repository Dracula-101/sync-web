import api from './api';
import type { ApiResponse, User, UserPreferences, UpdateUserData } from '../types';

export const userService = {
  // Get current user
  async getCurrentUser(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/user/me');
    return response.data.data!;
  },

  // Update current user
  async updateCurrentUser(data: UpdateUserData): Promise<User> {
    const formData = new FormData();

    if (data.username) {
      formData.append('username', data.username);
    }

    if (data.bio) {
      formData.append('bio', data.bio);
    }

    if (data.avatar) {
      formData.append('avatar', data.avatar);
    }

    if (data.background) {
      formData.append('background', data.background);
    }

    const response = await api.put<ApiResponse<User>>('/user/me', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data!;
  },

  // Delete current user
  async deleteCurrentUser(): Promise<void> {
    await api.delete('/user/me');
  },

  // Update preferences
  async updatePreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    const response = await api.put<ApiResponse<UserPreferences>>('/user/me/preferences', preferences);
    return response.data.data!;
  },

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.get('/user/me/password', {
      params: {
        current_password: currentPassword,
        new_password: newPassword,
      },
    });
  },

  // Search users
  async searchUsers(query: string, page = 1, limit = 20): Promise<User[]> {
    const response = await api.get<ApiResponse<User[]>>('/user/search', {
      params: { query, page, limit },
    });
    return response.data.data!;
  },

  // Get user by ID
  async getUserById(userId: string): Promise<User> {
    const response = await api.get<ApiResponse<User>>(`/user/${userId}`);
    return response.data.data!;
  },

  // Follow user
  async followUser(userId: string): Promise<void> {
    await api.post(`/user/follow/${userId}`);
  },

  // Unfollow user
  async unfollowUser(userId: string): Promise<void> {
    await api.post(`/user/unfollow/${userId}`);
  },

  // Block user
  async blockUser(userId: string): Promise<void> {
    await api.post(`/user/block/${userId}`);
  },

  // Unblock user
  async unblockUser(userId: string): Promise<void> {
    await api.post(`/user/unblock/${userId}`);
  },
};
