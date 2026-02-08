import api from './api';
import type {
  ApiResponse,
  Community,
  CreateCommunityData,
  UpdateCommunityData,
  AddModeratorData,
  BanUserData
} from '../types';

export const communityService = {
  // Create community
  async createCommunity(data: CreateCommunityData): Promise<Community> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('slug', data.slug);
    formData.append('shortDesc', data.shortDesc);

    if (data.description) {
      formData.append('description', data.description);
    }

    if (data.isPrivate !== undefined) {
      formData.append('isPrivate', String(data.isPrivate));
    }

    if (data.avatar_photo) {
      formData.append('avatar_photo', data.avatar_photo);
    }

    if (data.background_photo) {
      formData.append('background_photo', data.background_photo);
    }

    const response = await api.post<ApiResponse<Community>>('/community/create', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data!;
  },

  // Get community by ID
  async getCommunityById(communityId: string): Promise<Community> {
    const response = await api.get<ApiResponse<Community>>(`/community/${communityId}`);
    return response.data.data!;
  },

  // Update community
  async updateCommunity(communityId: string, data: UpdateCommunityData): Promise<Community> {
    const formData = new FormData();

    if (data.name) {
      formData.append('name', data.name);
    }

    if (data.shortDesc) {
      formData.append('shortDesc', data.shortDesc);
    }

    if (data.description) {
      formData.append('description', data.description);
    }

    if (data.isPrivate !== undefined) {
      formData.append('isPrivate', String(data.isPrivate));
    }

    if (data.avatar_photo) {
      formData.append('avatar_photo', data.avatar_photo);
    }

    if (data.background_photo) {
      formData.append('background_photo', data.background_photo);
    }

    const response = await api.put<ApiResponse<Community>>(`/community/${communityId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data!;
  },

  // Delete community
  async deleteCommunity(communityId: string): Promise<void> {
    await api.delete(`/community/${communityId}`);
  },

  // Search communities
  async searchCommunities(query: string, page = 1, limit = 20): Promise<Community[]> {
    const response = await api.get<ApiResponse<Community[]>>('/community/search', {
      params: { query, page, limit },
    });
    return response.data.data!;
  },

  // Join community
  async joinCommunity(communityId: string): Promise<void> {
    await api.post(`/community/user/join/${communityId}`);
  },

  // Leave community
  async leaveCommunity(communityId: string): Promise<void> {
    await api.post(`/community/user/leave/${communityId}`);
  },

  // Get joined communities
  async getJoinedCommunities(page = 1, limit = 20): Promise<Community[]> {
    const response = await api.get<ApiResponse<Community[]>>('/community/user/joined', {
      params: { page, limit },
    });
    return response.data.data!;
  },

  // Add moderator
  async addModerator(communityId: string, data: AddModeratorData): Promise<void> {
    await api.post(`/community/moderator/${communityId}/add`, data);
  },

  // Ban user
  async banUser(communityId: string, userId: string, data: BanUserData): Promise<void> {
    await api.post(`/community/moderator/${communityId}/ban/${userId}`, data);
  },
};
