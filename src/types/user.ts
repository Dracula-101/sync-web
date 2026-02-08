import type { MediaAsset } from './common';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: {
    displayname: string;
    nativename: string;
  };
  timezone: {
    displayname: string;
    timezone: string;
  };
  location?: string;
  notifications: {
    email: boolean;
    push: boolean;
  };
  contentSettings: {
    showAdultContent: boolean;
    showSensitiveContent: boolean;
  };
  privacySettings: {
    isProfileVisible: boolean;
    isEmailVisible: boolean;
    isJoinedWavelengthsVisible: boolean;
    followersVisible: boolean;
  };
}

export interface User {
  // Backend returns "id" from GET /user/me, "userId" from auth responses
  id?: string;
  userId?: string;
  username: string;
  email: string;
  bio?: string;
  status: 'active' | 'inactive' | 'suspended';
  verifiedEmail?: boolean;
  avatar?: {
    profile?: MediaAsset;
    background?: MediaAsset;
  } | string;
  background?: string;
  synergy?: {
    posts: number;
    comments: number;
    total: number;
  };
  preferences?: UserPreferences;
  joinedWavelengths?: string[];
  moderatorOf?: string[];
  follows?: string[] | number;
  followers?: string[] | number;
  providers?: string[];
  isFollowed?: boolean;
  isFollowing?: boolean;
  isBlocked?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastSeen?: string;
}

// Helper to get user ID consistently
export function getUserId(user: User): string {
  return user.id || user.userId || '';
}

export interface UpdateUserData {
  username?: string;
  bio?: string;
  avatar?: File;
  background?: File;
}
