import type { User } from './user';
import type { CommunityEmbed } from './community';

export interface Comment {
  id: string;
  postId: string;
  authorId?: string;
  parentId?: string;
  content: string;
  synergy: number;
  replyCount: number;
  level: number;
  path: string;
  isEdited: boolean;
  isPinned: boolean;
  isStickied?: boolean;
  isLocked?: boolean;
  isDeleted?: boolean;
  isRemoved?: boolean;
  hasMedia?: boolean;
  status: string;
  createdAt: string;
  updatedAt?: string;
  author?: User;
  community?: CommunityEmbed;
  replies?: Comment[];
  isLiked?: boolean;
  isDisliked?: boolean;
}

export interface CreateCommentData {
  post_id: string;
  community_id: string;
  comment: string;
}

export interface CreateReplyData {
  comment_id: string;
  reply: string;
}

export interface UpdateCommentData {
  content: string;
}
