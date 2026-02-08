import api from './api';
import type {
  ApiResponse,
  Community,
  CommunityListResponse,
  CreateCommunityData,
  CreateCommunityResponse,
  UpdateCommunityData,
  AddModeratorData,
  BanUserData
} from '../types';

export const communityService = {
  // Create community
  async createCommunity(data: CreateCommunityData): Promise<CreateCommunityResponse> {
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

    const response = await api.post<ApiResponse<CreateCommunityResponse>>('/community/create', formData, {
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
    return response.data.data ?? [];
  },

  // Autocomplete communities
  async autocompleteCommunities(query: string): Promise<Community[]> {
    const response = await api.get<ApiResponse<Community[]>>('/community/autocomplete', {
      params: { query },
    });
    return response.data.data ?? [];
  },

  // Join community
  async joinCommunity(communityId: string): Promise<void> {
    await api.post(`/community/user/join/${communityId}`);
  },

  // Leave community
  async leaveCommunity(communityId: string): Promise<void> {
    await api.post(`/community/user/leave/${communityId}`);
  },

  // Get owner communities
  async getOwnerCommunities(page = 1, limit = 20): Promise<Community[]> {
    const response = await api.get<ApiResponse<CommunityListResponse>>('/community/user/communities/owner', {
      params: { page, limit },
    });
    return response.data.data?.communities ?? [];
  },

  // Get joined communities
  async getJoinedCommunities(page = 1, limit = 20): Promise<Community[]> {
    const response = await api.get<ApiResponse<CommunityListResponse>>('/community/user/communities/joined', {
      params: { page, limit },
    });
    return response.data.data?.communities ?? [];
  },

  // Add moderator
  async addModerator(communityId: string, data: AddModeratorData): Promise<void> {
    await api.post(`/community/moderator/${communityId}/add`, data);
  },

  // Remove moderator
  async removeModerator(communityId: string, userId: string, reason?: string): Promise<void> {
    await api.delete(`/community/moderator/${communityId}/remove`, {
      data: { userId, reason },
    });
  },

  // Update moderator
  async updateModerator(communityId: string, userId: string, role: string): Promise<void> {
    await api.post(`/community/moderator/${communityId}/update`, { userId, role });
  },

  // Get moderators
  async getModerators(communityId: string, page = 1, limit = 10): Promise<unknown> {
    const response = await api.get(`/community/moderator/${communityId}/list`, {
      params: { page, limit },
    });
    return response.data.data;
  },

  // Ban user
  async banUser(communityId: string, userId: string, data: BanUserData): Promise<void> {
    await api.post(`/community/moderator/${communityId}/ban/${userId}`, data);
  },
};
