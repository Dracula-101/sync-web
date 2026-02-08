import api from './api';
import type { ApiResponse, Comment, CreateCommentData, CreateReplyData, UpdateCommentData } from '../types';

export const commentService = {
  // Create comment
  async createComment(data: CreateCommentData): Promise<void> {
    await api.post('/comment/post/create', data);
  },

  // Create reply
  async createReply(data: CreateReplyData): Promise<void> {
    await api.post('/comment/post/reply/create', data);
  },

  // Update comment
  async updateComment(commentId: string, data: UpdateCommentData): Promise<void> {
    await api.put(`/comment/post/${commentId}`, data);
  },

  // Delete comment
  async deleteComment(commentId: string): Promise<void> {
    await api.delete(`/comment/post/${commentId}`);
  },

  // Get comments for post
  async getPostComments(postId: string, page = 1, limit = 20): Promise<Comment[]> {
    const response = await api.get<ApiResponse<Comment[]>>(`/comment/post/${postId}`, {
      params: { page, limit },
    });
    return response.data.data ?? [];
  },

  // Get replies for comment
  async getCommentReplies(postId: string, commentId: string, page = 1, limit = 20): Promise<Comment[]> {
    const response = await api.get<ApiResponse<Comment[]>>(`/comment/post/${postId}/reply/${commentId}`, {
      params: { page, limit },
    });
    return response.data.data ?? [];
  },

  // Like comment
  async likeComment(commentId: string): Promise<void> {
    await api.post(`/comment/like/${commentId}`);
  },

  // Dislike comment
  async dislikeComment(commentId: string): Promise<void> {
    await api.post(`/comment/dislike/${commentId}`);
  },

  // Get my comments
  async getMyComments(page = 1, limit = 20): Promise<Comment[]> {
    const response = await api.get<ApiResponse<Comment[]>>('/comment/user', {
      params: { page, limit },
    });
    return response.data.data ?? [];
  },

  // Get user comments
  async getUserComments(userId: string, page = 1, limit = 20): Promise<Comment[]> {
    const response = await api.get<ApiResponse<Comment[]>>(`/comment/user/${userId}`, {
      params: { page, limit },
    });
    return response.data.data ?? [];
  },
};
