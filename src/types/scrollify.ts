import type { SoundConfig } from '../utils/soundEngine';

export type Category =
  | 'Gaming'
  | 'Technology'
  | 'Entertainment'
  | 'Education'
  | 'Memes'
  | 'Music'
  | 'Art & Design';

export interface Creator {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  coverImage: string;
  bio: string;
  website: string;
  location: string;
  verified: boolean;
  roleLabel?: string;
  followersCount: number;
  followingCount: number;
  joinedAt: string;
  primaryCategory: Category;
  status: 'active' | 'restricted';
}

export type PostType = 'video' | 'image' | 'text';

export interface VideoChapter {
  time: string;
  seconds: number;
  title: string;
}

export interface VideoQAItem {
  question: string;
  timestamp: string;
  seconds: number;
  answer: string;
}

export interface FeedPost {
  id: string;
  creatorId: string;
  type: PostType;
  title?: string;
  caption: string;
  mediaUrl?: string;
  galleryUrls?: string[];
  durationSeconds?: number;
  durationLabel?: string;
  maxResolution?: '1080p' | '720p';
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  savesCount: number;
  timestamp: string;
  createdAtMs: number;
  category: Category;
  hashtags: string[];
  communityId?: string;
  visibility: 'public' | 'followers' | 'private';
  isRecommended?: boolean;
  recommendationReason?: string;
  aiSafetyStatus: 'Verified Safe' | 'Review Suggested' | 'Policy Flagged';
  aiSummary?: string;
  transcript?: { time: string; speaker: string; line: string }[];
  chapters?: VideoChapter[];
  askVideoQA?: VideoQAItem[];
  captionsByLang?: Record<string, string>;
}

export interface ShortItem {
  id: string;
  creatorId: string;
  title: string;
  caption: string;
  thumbnailUrl: string;
  videoUrl?: string;
  durationSeconds: number;
  durationLabel: string;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  savesCount: number;
  hashtags: string[];
  audioTitle: string;
  category: Category;
  timestamp: string;
}

export interface CommentItem {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  timestamp: string;
  likesCount: number;
  replies?: CommentItem[];
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerUrl: string;
  accentHex: string;
  membersCount: number;
  onlineCount: number;
  category: Category;
  rules: string[];
  moderators: string[];
  moderationNote: string;
  postsCount: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  status?: 'sending' | 'delivered' | 'read';
  reactions?: string[];
  replyTo?: {
    id: string;
    senderName: string;
    text: string;
  };
  attachment?: {
    type: 'image' | 'video' | 'post';
    label: string;
    previewUrl?: string;
  };
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  title?: string;
  participantIds: string[];
  unreadCount: number;
  lastActive: string;
  isMuted?: boolean;
  messages: ChatMessage[];
}

export type NotificationType = 'like' | 'comment' | 'follow' | 'mention' | 'reply';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  actorId: string;
  postId?: string;
  text: string;
  previewText?: string;
  timestamp: string;
  read: boolean;
}

export interface SavedCollection {
  id: string;
  name: string;
  description: string;
  postIds: string[];
  updatedAt: string;
}

export interface DraftItem {
  id: string;
  type: PostType;
  title: string;
  caption: string;
  hashtags: string[];
  visibility: 'public' | 'followers' | 'private';
  category: Category;
  thumbnailUrl?: string;
  updatedAt: string;
  status: 'draft' | 'scheduled' | 'published';
}

export interface ModerationQueueItem {
  id: string;
  targetType: 'video' | 'post' | 'comment' | 'account';
  targetId: string;
  title: string;
  creatorId: string;
  reason: string;
  severity: 'low' | 'medium' | 'high';
  aiConfidence: number;
  aiNote: string;
  reportedAt: string;
  status: 'pending' | 'approved' | 'removed' | 'escalated';
}

export type ThemePreference = 'dark' | 'light' | 'system';

export interface AppSettings {
  account: {
    email: string;
    phone: string;
    handle: string;
    region: string;
  };
  privacy: {
    privateAccount: boolean;
    showActivityStatus: boolean;
    allowDirectMessagesFrom: 'everyone' | 'following' | 'none';
    allowMentions: 'everyone' | 'following';
  };
  security: {
    twoFactorEnabled: boolean;
    loginAlerts: boolean;
    activeSessions: { device: string; location: string; lastActive: string; current?: boolean }[];
  };
  notifications: {
    likes: boolean;
    comments: boolean;
    follows: boolean;
    mentions: boolean;
    communityUpdates: boolean;
    emailDigest: boolean;
  };
  appearance: {
    theme: ThemePreference;
    compactFeed: boolean;
    autoplayPreviews: boolean;
  };
  accessibility: {
    reducedMotion: boolean;
    highContrast: boolean;
    alwaysShowCaptions: boolean;
    fontSize: 'default' | 'large';
  };
  sound: SoundConfig;
  language: {
    interfaceLang: string;
    autoTranslateCaptions: boolean;
    preferredCaptionLang: string;
  };
  contentPreferences: {
    interestedCategories: Category[];
    hideSensitiveContent: boolean;
    recommendationTransparency: boolean;
  };
  blockedUserIds: string[];
}
