import type { MediaAsset } from './common';
import type { User } from './user';
import type { PostType } from './post';

export type JoinPolicy = 'open' | 'approval' | 'invite';
export type ModeratorRole = 'owner' | 'admin' | 'moderator';

export interface CommunitySettings {
  joinPolicy: JoinPolicy;
  postApproval: boolean;
  allowedPostTypes: PostType[];
  enableComments: boolean;
  minSynergyToPost: number;
}

export interface Community {
  communityId: string;
  name: string;
  slug: string;
  shortDesc: string;
  description?: string;
  ownerId: string;
  isPrivate: boolean;
  status: string;
  memberCount: number;
  postCount: number;
  media?: {
    avatar?: MediaAsset;
    background?: MediaAsset;
  };
  settings: CommunitySettings;
  createdAt: string;
  owner?: User;
  isMember?: boolean;
  userRole?: ModeratorRole | 'member';
}

export interface CreateCommunityData {
  name: string;
  slug: string;
  shortDesc: string;
  description?: string;
  isPrivate?: boolean;
  avatar_photo?: File;
  background_photo?: File;
}

export interface UpdateCommunityData {
  name?: string;
  shortDesc?: string;
  description?: string;
  isPrivate?: boolean;
  avatar_photo?: File;
  background_photo?: File;
}

export interface AddModeratorData {
  userId: string;
  role: 'moderator' | 'admin';
  permissions?: string[];
}

export interface BanUserData {
  reason: string;
  duration?: string;
}
