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
  userId: string;
  username: string;
  email: string;
  bio?: string;
  status: 'active' | 'inactive' | 'suspended';
  verifiedEmail: boolean;
  avatar?: {
    profile?: MediaAsset;
    background?: MediaAsset;
  };
  synergy: {
    posts: number;
    comments: number;
    total: number;
  };
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
  lastSeen: string;
}

export interface UpdateUserData {
  username?: string;
  bio?: string;
  avatar?: File;
  background?: File;
}
