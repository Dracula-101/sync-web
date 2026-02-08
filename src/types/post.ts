import type { MediaAsset } from './common';
import type { User } from './user';
import type { Community } from './community';

export type PostType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'LINK';
export type PostStatus = 'published' | 'draft' | 'removed';

export interface Post {
  postId: string;
  communityId: string;
  authorId: string;
  type: PostType;
  title: string;
  content: string;
  status: PostStatus;
  synergy: number;
  viewCount: number;
  commentCount: number;
  shareCount: number;
  saveCount: number;
  isNSFW: boolean;
  isSpoiler: boolean;
  isStickied: boolean;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  media?: MediaAsset[];
  tags?: string[];
  author?: User;
  community?: Community;
  userVote?: 'like' | 'dislike' | null;
  isSaved?: boolean;
}

export interface CreatePostData {
  title: string;
  content: string;
  communityId: string;
  type: PostType;
  tags?: string[];
  isNSFW?: boolean;
  isSpoiler?: boolean;
  media?: File[];
}

export interface UpdatePostData {
  title?: string;
  content?: string;
  tags?: string[];
}
