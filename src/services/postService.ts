import api from './api';
import type { ApiResponse, Post, PostListResponse, CreatePostData, CreatePostResponse, UpdatePostData } from '../types';

export const postService = {
  // Create post
  async createPost(data: CreatePostData): Promise<CreatePostResponse> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('content', data.content);
    formData.append('communityId', data.communityId);
    formData.append('type', data.type);

    if (data.tags && data.tags.length > 0) {
      formData.append('tags', JSON.stringify(data.tags));
    }

    if (data.isNSFW !== undefined) {
      formData.append('isNSFW', String(data.isNSFW));
    }

    if (data.isSpoiler !== undefined) {
      formData.append('isSpoiler', String(data.isSpoiler));
    }

    if (data.media && data.media.length > 0) {
      data.media.forEach((file) => {
        formData.append('media', file);
      });
    }

    const response = await api.post<ApiResponse<CreatePostResponse>>('/post/create', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data.data!;
  },

  // Get post by ID
  async getPostById(postId: string): Promise<Post> {
    const response = await api.get<ApiResponse<Post>>(`/post/get/${postId}`);
    return response.data.data!;
  },

  // Update post
  async updatePost(postId: string, data: UpdatePostData): Promise<Post> {
    const response = await api.put<ApiResponse<Post>>(`/post/${postId}`, data);
    return response.data.data!;
  },

  // Delete post
  async deletePost(postId: string): Promise<void> {
    await api.delete(`/post/${postId}`);
  },

  // Like post
  async likePost(postId: string): Promise<void> {
    await api.post(`/post/like/${postId}`);
  },

  // Dislike post
  async dislikePost(postId: string): Promise<void> {
    await api.post(`/post/dislike/${postId}`);
  },

  // Save post
  async savePost(postId: string): Promise<void> {
    await api.post(`/post/save/${postId}`);
  },

  // Share post
  async sharePost(postId: string): Promise<void> {
    await api.post(`/post/share/${postId}`);
  },

  // Get feed posts
  async getFeedPosts(page = 1, limit = 20): Promise<Post[]> {
    const response = await api.get<ApiResponse<PostListResponse>>('/post/feed', {
      params: { page, limit },
    });
    return response.data.data?.posts ?? [];
  },

  // Get trending posts
  async getTrendingPosts(page = 1, limit = 20): Promise<Post[]> {
    const response = await api.get<ApiResponse<PostListResponse>>('/post/trending', {
      params: { page, limit },
    });
    return response.data.data?.posts ?? [];
  },

  // Get popular posts
  async getPopularPosts(page = 1, limit = 20): Promise<Post[]> {
    const response = await api.get<ApiResponse<PostListResponse>>('/post/popular', {
      params: { page, limit },
    });
    return response.data.data?.posts ?? [];
  },

  // Get saved posts
  async getSavedPosts(page = 1, limit = 20): Promise<Post[]> {
    const response = await api.get<ApiResponse<PostListResponse>>('/post/saved', {
      params: { page, limit },
    });
    return response.data.data?.posts ?? [];
  },

  // Get user posts
  async getUserPosts(userId: string, page = 1, limit = 20): Promise<Post[]> {
    const response = await api.get<ApiResponse<PostListResponse>>(`/post/user/${userId}`, {
      params: { page, limit },
    });
    return response.data.data?.posts ?? [];
  },

  // Get community posts
  async getCommunityPosts(communityId: string, page = 1, limit = 20): Promise<Post[]> {
    const response = await api.get<ApiResponse<PostListResponse>>(`/post/get/community/${communityId}`, {
      params: { page, limit },
    });
    return response.data.data?.posts ?? [];
  },
};
