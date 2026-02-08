import type { MediaAsset } from './common';
import type { User } from './user';
import type { PostType } from './post';

export type JoinPolicy = 'open' | 'approval' | 'invite';
export type ModeratorRole = 'owner' | 'admin' | 'moderator' | 'content_mod' | 'user_mod' | 'auto_mod';

export interface CommunitySettings {
  joinPolicy: JoinPolicy;
  postApproval: boolean;
  allowedPostTypes: PostType[] | string[];
  enableComments: boolean;
  enableDirectMessages?: boolean;
  showInDiscovery?: boolean;
  defaultCommentSort?: string;
  defaultPostSort?: string;
  enablePolls?: boolean;
  enableEvents?: boolean;
  allowCrossposting?: boolean;
  allowUserFlairs?: boolean;
  allowPostFlairs?: boolean;
  allowNSFWContent?: boolean;
  requirePostTag?: boolean;
  language?: string;
  contentFilters?: string[];
  minAccountAgeToPost?: number;
  minSynergyToPost: number;
}

export interface CommunityRule {
  id: string;
  title: string;
  description: string;
  priority: number;
  isRequired: boolean;
  reportOption: boolean;
}

export interface CommunityTag {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface CommunityStats {
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
  growthRate: number;
  engagementRate: number;
  topTags: string[];
  popularityScore: number;
  lastUpdated: string;
}

// Simplified community object embedded in post/comment responses
export interface CommunityEmbed {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  background?: string;
  createdAt?: string;
  status?: string;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  shortDesc?: string;
  description?: string;
  ownerId?: string;
  isPrivate: boolean;
  status: string;
  memberCount: number;
  postCount: number;
  media?: {
    avatar?: MediaAsset;
    background?: MediaAsset;
    favicon?: string;
    gallery?: string[];
    featuredPost?: string;
  };
  rules?: CommunityRule[];
  tags?: CommunityTag[];
  moderators?: string[];
  settings?: CommunitySettings;
  stats?: CommunityStats;
  createdAt?: string;
  updatedAt?: string;
  owner?: User;
  isMember?: boolean;
  userRole?: ModeratorRole | 'member';
  // Search result fields
  score?: number;
  matched?: string[];
}

export interface CommunityListResponse {
  communities: Community[];
  total: number;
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

export interface CreateCommunityResponse {
  community_id: string;
  name: string;
  slug: string;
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
  role: ModeratorRole;
  permissions?: string[];
}

export interface BanUserData {
  reason: string;
  duration?: string;
}
