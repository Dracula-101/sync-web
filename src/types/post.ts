import type { User } from './user';
import type { CommunityEmbed } from './community';

export type PostType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'LINK';
export type PostStatus = 'active' | 'draft' | 'removed';

export interface PostMedia {
  id: string;
  type?: string;
  url: string;
  width?: number;
  height?: number;
  fileSize?: number;
  createdAt?: string;
}

export interface Post {
  id: string;
  communityId?: string;
  authorId?: string;
  type: PostType;
  title: string;
  content?: string;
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
  isArchived?: boolean;
  createdAt: string;
  updatedAt?: string;
  lastActivityAt?: string;
  media?: PostMedia[];
  tags?: string[] | null;
  author?: User;
  community?: CommunityEmbed;
  isLiked?: boolean;
  isDisliked?: boolean;
  isSaved?: boolean;
}

// Response shape for paginated post list endpoints
export interface PostListResponse {
  posts: Post[];
  Page?: number;
  Limit?: number;
  page?: number;
  limit?: number;
  total?: number;
  total_page?: number;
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

export interface CreatePostResponse {
  postId: string;
}

export interface UpdatePostData {
  title?: string;
  content?: string;
  tags?: string[];
}
