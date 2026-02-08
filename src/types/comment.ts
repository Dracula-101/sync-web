import type { User } from './user';

export interface Comment {
  commentId: string;
  postId: string;
  authorId: string;
  parentId?: string;
  content: string;
  synergy: number;
  replyCount: number;
  level: number;
  path: string;
  isEdited: boolean;
  isPinned: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  author?: User;
  replies?: Comment[];
  userVote?: 'like' | 'dislike' | null;
}

export interface CreateCommentData {
  postId: string;
  content: string;
}

export interface CreateReplyData {
  commentId: string;
  postId: string;
  content: string;
}

export interface UpdateCommentData {
  content: string;
}
