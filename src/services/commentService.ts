import api from './api';
import type { ApiResponse, Comment, CreateCommentData, CreateReplyData, UpdateCommentData } from '../types';

export const commentService = {
  // Create comment
  async createComment(data: CreateCommentData): Promise<Comment> {
    const response = await api.post<ApiResponse<Comment>>('/comment/post/create', data);
    return response.data.data!;
  },

  // Create reply
  async createReply(data: CreateReplyData): Promise<Comment> {
    const response = await api.post<ApiResponse<Comment>>('/comment/post/reply/create', data);
    return response.data.data!;
  },

  // Update comment
  async updateComment(commentId: string, data: UpdateCommentData): Promise<Comment> {
    const response = await api.put<ApiResponse<Comment>>(`/comment/post/${commentId}`, data);
    return response.data.data!;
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
    return response.data.data!;
  },

  // Get replies for comment
  async getCommentReplies(postId: string, commentId: string, page = 1, limit = 20): Promise<Comment[]> {
    const response = await api.get<ApiResponse<Comment[]>>(`/comment/post/${postId}/reply/${commentId}`, {
      params: { page, limit },
    });
    return response.data.data!;
  },

  // Like comment
  async likeComment(commentId: string): Promise<void> {
    await api.post(`/comment/like/${commentId}`);
  },

  // Dislike comment
  async dislikeComment(commentId: string): Promise<void> {
    await api.post(`/comment/dislike/${commentId}`);
  },
};
