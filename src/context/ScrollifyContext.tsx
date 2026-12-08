import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CURRENT_USER_ID,
  INITIAL_COLLECTIONS,
  INITIAL_COMMENTS,
  INITIAL_COMMUNITIES,
  INITIAL_CONVERSATIONS,
  INITIAL_CREATORS,
  INITIAL_DRAFTS,
  INITIAL_MODERATION_QUEUE,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_SETTINGS,
  INITIAL_SHORTS,
} from '../data/mockData';
import {
  AppSettings,
  CommentItem,
  Community,
  Conversation,
  Creator,
  DraftItem,
  FeedPost,
  ModerationQueueItem,
  NotificationItem,
  SavedCollection,
  ShortItem,
} from '../types/scrollify';
import { type SoundEffectType, soundEngine } from '../utils/soundEngine';

const SETTINGS_STORAGE_KEY = 'scrollify-settings-v2';

function loadStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return INITIAL_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...INITIAL_SETTINGS,
      ...parsed,
      account: { ...INITIAL_SETTINGS.account, ...parsed.account },
      privacy: { ...INITIAL_SETTINGS.privacy, ...parsed.privacy },
      security: { ...INITIAL_SETTINGS.security, ...parsed.security },
      notifications: { ...INITIAL_SETTINGS.notifications, ...parsed.notifications },
      appearance: { ...INITIAL_SETTINGS.appearance, ...parsed.appearance },
      accessibility: { ...INITIAL_SETTINGS.accessibility, ...parsed.accessibility },
      sound: { ...INITIAL_SETTINGS.sound, ...parsed.sound },
      language: { ...INITIAL_SETTINGS.language, ...parsed.language },
      contentPreferences: { ...INITIAL_SETTINGS.contentPreferences, ...parsed.contentPreferences },
      blockedUserIds: parsed.blockedUserIds || INITIAL_SETTINGS.blockedUserIds,
    };
  } catch {
    return INITIAL_SETTINGS;
  }
}

interface ToastState {
  id: number;
  message: string;
  tone?: 'default' | 'success' | 'info';
}

interface ScrollifyContextValue {
  creators: Creator[];
  currentUserId: string;
  currentUser: Creator;
  switchUser: (creatorId: string) => void;
  updateCurrentProfile: (updates: Partial<Pick<Creator, 'displayName' | 'bio' | 'website' | 'location'>>) => void;
  getCreator: (creatorId: string) => Creator | undefined;

  followingIds: string[];
  isFollowing: (creatorId: string) => boolean;
  toggleFollow: (creatorId: string) => void;

  posts: FeedPost[];
  addPost: (
    post: Omit<
      FeedPost,
      | 'id'
      | 'createdAtMs'
      | 'timestamp'
      | 'viewsCount'
      | 'likesCount'
      | 'commentsCount'
      | 'sharesCount'
      | 'savesCount'
      | 'aiSafetyStatus'
    >
  ) => FeedPost;
  deletePost: (postId: string) => void;

  shorts: ShortItem[];
  likedPostIds: string[];
  likedShortIds: string[];
  toggleLikePost: (postId: string) => void;
  toggleLikeShort: (shortId: string) => void;

  savedPostIds: string[];
  savedShortIds: string[];
  toggleSavePost: (postId: string) => void;
  toggleSaveShort: (shortId: string) => void;

  collections: SavedCollection[];
  createCollection: (name: string, description: string) => void;
  togglePostInCollection: (collectionId: string, postId: string) => void;
  deleteCollection: (collectionId: string) => void;

  comments: CommentItem[];
  getCommentsForPost: (postId: string) => CommentItem[];
  addComment: (postId: string, text: string) => void;

  communities: Community[];
  joinedCommunityIds: string[];
  toggleJoinCommunity: (communityId: string) => void;

  conversations: Conversation[];
  typingConversations: Record<string, boolean>;
  unreadMessagesCount: number;
  sendMessage: (
    conversationId: string,
    text: string,
    attachmentLabel?: string,
    replyTo?: Conversation['messages'][number]['replyTo']
  ) => void;
  toggleMessageReaction: (conversationId: string, messageId: string, emoji: string) => void;
  markConversationRead: (conversationId: string) => void;
  toggleMuteConversation: (conversationId: string) => void;

  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  drafts: DraftItem[];
  saveDraft: (draft: Omit<DraftItem, 'id' | 'updatedAt'>) => void;
  publishDraft: (draftId: string) => void;
  deleteDraft: (draftId: string) => void;

  moderationQueue: ModerationQueueItem[];
  updateModerationStatus: (id: string, status: ModerationQueueItem['status']) => void;
  toggleCreatorStatus: (creatorId: string) => void;

  recentSearches: string[];
  addSearchHistory: (query: string) => void;
  removeSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;

  settings: AppSettings;
  resolvedTheme: 'dark' | 'light';
  updateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
  blockUser: (creatorId: string) => void;
  unblockUser: (creatorId: string) => void;

  createModalOpen: boolean;
  setCreateModalOpen: (open: boolean) => void;

  activeCommentsPostId: string | null;
  setActiveCommentsPostId: (postId: string | null) => void;

  playSound: (effect: SoundEffectType) => void;

  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
}

const ScrollifyContext = createContext<ScrollifyContextValue | null>(null);

export function ScrollifyProvider({ children }: { children: React.ReactNode }) {
  const [creators, setCreators] = useState<Creator[]>(INITIAL_CREATORS);
  const [currentUserId, setCurrentUserId] = useState<string>(CURRENT_USER_ID);
  const [followingIds, setFollowingIds] = useState<string[]>([
    'creator-maya',
    'creator-sora',
    'creator-nina',
  ]);
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [shorts] = useState<ShortItem[]>(INITIAL_SHORTS);
  const [likedPostIds, setLikedPostIds] = useState<string[]>(['post-img-1', 'post-txt-1']);
  const [likedShortIds, setLikedShortIds] = useState<string[]>(['short-1']);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([
    'post-vid-1',
    'post-img-1',
    'post-vid-3',
    'post-vid-4',
    'post-vid-5',
  ]);
  const [savedShortIds, setSavedShortIds] = useState<string[]>(['short-2']);
  const [collections, setCollections] = useState<SavedCollection[]>(INITIAL_COLLECTIONS);
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [communities] = useState<Community[]>(INITIAL_COMMUNITIES);
  const [joinedCommunityIds, setJoinedCommunityIds] = useState<string[]>([
    'comm-tech',
    'comm-design',
  ]);
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [typingConversations, setTypingConversations] = useState<Record<string, boolean>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [drafts, setDrafts] = useState<DraftItem[]>(INITIAL_DRAFTS);
  const [moderationQueue, setModerationQueue] = useState<ModerationQueueItem[]>(
    INITIAL_MODERATION_QUEUE
  );
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Arm workstations',
    'Blender glass shader',
    'Shibuya synth',
    'Orbital mechanics',
  ]);
  const [settings, setSettings] = useState<AppSettings>(loadStoredSettings);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, tone: ToastState['tone'] = 'default') => {
    setToast({ id: Date.now(), message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  // Listen for OS theme changes when System mode is active
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'dark' | 'light' =
    settings.appearance.theme === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : settings.appearance.theme;

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Apply resolved theme, theme-color meta, and accessibility classes smoothly
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', resolvedTheme === 'light' ? '#F4F5F8' : '#090A0D');
    }

    root.classList.toggle('reduced-motion', settings.accessibility.reducedMotion);
    root.classList.toggle('high-contrast', settings.accessibility.highContrast);
    root.style.fontSize = settings.accessibility.fontSize === 'large' ? '17px' : '16px';
  }, [resolvedTheme, settings.accessibility]);

  const playSound = (effect: SoundEffectType) => {
    soundEngine.play(effect, settings.sound);
  };

  const currentUser = useMemo(
    () => creators.find((c) => c.id === currentUserId) || creators[0],
    [creators, currentUserId]
  );

  const getCreator = (creatorId: string) => creators.find((c) => c.id === creatorId);

  const switchUser = (creatorId: string) => {
    const target = creators.find((c) => c.id === creatorId);
    if (!target) return;
    setCurrentUserId(creatorId);
    showToast(`Switched active preview account to @${target.username}`, 'info');
  };

  const updateCurrentProfile: ScrollifyContextValue['updateCurrentProfile'] = (updates) => {
    setCreators((prev) =>
      prev.map((c) => (c.id === currentUserId ? { ...c, ...updates } : c))
    );
    showToast('Profile updated locally', 'success');
  };

  const isFollowing = (creatorId: string) => followingIds.includes(creatorId);

  const toggleFollow = (creatorId: string) => {
    if (creatorId === currentUserId) return;
    const target = getCreator(creatorId);
    setFollowingIds((prev) => {
      const exists = prev.includes(creatorId);
      if (exists) {
        showToast(`Unfollowed @${target?.username ?? 'creator'}`);
        return prev.filter((id) => id !== creatorId);
      }
      playSound('follow');
      showToast(`Following @${target?.username ?? 'creator'}`, 'success');
      return [...prev, creatorId];
    });
  };

  const toggleLikePost = (postId: string) => {
    const already = likedPostIds.includes(postId);
    if (!already) playSound('like');
    setLikedPostIds((prev) =>
      already ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likesCount: Math.max(0, p.likesCount + (already ? -1 : 1)) }
          : p
      )
    );
  };

  const toggleLikeShort = (shortId: string) => {
    const already = likedShortIds.includes(shortId);
    if (!already) playSound('like');
    setLikedShortIds((prev) =>
      already ? prev.filter((id) => id !== shortId) : [...prev, shortId]
    );
  };

  const toggleSavePost = (postId: string) => {
    const already = savedPostIds.includes(postId);
    if (!already) playSound('save');
    setSavedPostIds((prev) =>
      already ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, savesCount: Math.max(0, p.savesCount + (already ? -1 : 1)) }
          : p
      )
    );
    showToast(already ? 'Removed from Saved' : 'Saved to your library', already ? 'default' : 'success');
  };

  const toggleSaveShort = (shortId: string) => {
    const already = savedShortIds.includes(shortId);
    if (!already) playSound('save');
    setSavedShortIds((prev) =>
      already ? prev.filter((id) => id !== shortId) : [...prev, shortId]
    );
    showToast(already ? 'Removed Reel from Saved' : 'Saved Reel', already ? 'default' : 'success');
  };

  const createCollection = (name: string, description: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newCol: SavedCollection = {
      id: `col-${Date.now()}`,
      name: trimmed,
      description: description.trim() || 'Custom collection',
      postIds: [],
      updatedAt: 'Just now',
    };
    setCollections((prev) => [newCol, ...prev]);
    playSound('save');
    showToast(`Created collection "${trimmed}"`, 'success');
  };

  const togglePostInCollection = (collectionId: string, postId: string) => {
    setCollections((prev) =>
      prev.map((c) => {
        if (c.id !== collectionId) return c;
        const exists = c.postIds.includes(postId);
        return {
          ...c,
          postIds: exists ? c.postIds.filter((id) => id !== postId) : [...c.postIds, postId],
          updatedAt: 'Just now',
        };
      })
    );
    playSound('save');
    showToast('Updated collection', 'success');
  };

  const deleteCollection = (collectionId: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== collectionId));
    showToast('Collection removed');
  };

  const getCommentsForPost = (postId: string) =>
    comments.filter((c) => c.postId === postId);

  const addComment = (postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      postId,
      authorId: currentUserId,
      text: trimmed,
      timestamp: 'Just now',
      likesCount: 0,
    };
    setComments((prev) => [newComment, ...prev]);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
      )
    );
    playSound('send');
    showToast('Comment posted (local prototype)', 'success');
  };

  const addPost: ScrollifyContextValue['addPost'] = (input) => {
    const newPost: FeedPost = {
      ...input,
      id: `post-local-${Date.now()}`,
      createdAtMs: Date.now(),
      timestamp: 'Just now',
      viewsCount: 1,
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      savesCount: 0,
      aiSafetyStatus: 'Verified Safe',
    };
    setPosts((prev) => [newPost, ...prev]);
    playSound('publish');
    showToast('Published to local feed (simulated prototype)', 'success');
    return newPost;
  };

  const deletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Removed post from local feed');
  };

  const toggleJoinCommunity = (communityId: string) => {
    const comm = communities.find((c) => c.id === communityId);
    setJoinedCommunityIds((prev) => {
      const exists = prev.includes(communityId);
      if (!exists) playSound('follow');
      showToast(
        exists
          ? `Left ${comm?.name ?? 'community'}`
          : `Joined ${comm?.name ?? 'community'}`,
        exists ? 'default' : 'success'
      );
      return exists ? prev.filter((id) => id !== communityId) : [...prev, communityId];
    });
  };

  const unreadMessagesCount = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const sendMessage = (
    conversationId: string,
    text: string,
    attachmentLabel?: string,
    replyTo?: Conversation['messages'][number]['replyTo']
  ) => {
    const trimmed = text.trim();
    if (!trimmed && !attachmentLabel) return;
    const now = new Date();
    const hhmm = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          lastActive: 'Just now',
          messages: [
            ...conv.messages,
            {
              id: msgId,
              senderId: currentUserId,
              text: trimmed || 'Shared an attachment',
              timestamp: hhmm,
              status: 'sending',
              replyTo,
              attachment: attachmentLabel
                ? { type: 'image', label: attachmentLabel }
                : undefined,
            },
          ],
        };
      })
    );

    playSound('send');

    // Animate sending -> delivered -> read + simulated typing feedback
    setTimeout(() => {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: conv.messages.map((m) =>
                  m.id === msgId ? { ...m, status: 'delivered' } : m
                ),
              }
            : conv
        )
      );
    }, 350);

    setTimeout(() => {
      setTypingConversations((prev) => ({ ...prev, [conversationId]: true }));
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: conv.messages.map((m) =>
                  m.id === msgId ? { ...m, status: 'read' } : m
                ),
              }
            : conv
        )
      );
    }, 900);

    setTimeout(() => {
      setTypingConversations((prev) => ({ ...prev, [conversationId]: false }));
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== conversationId) return conv;
          const replySender =
            conv.participantIds.find((id) => id !== currentUserId) || conv.participantIds[0];
          const replyNow = new Date();
          const replyTime = `${replyNow.getHours().toString().padStart(2, '0')}:${replyNow
            .getMinutes()
            .toString()
            .padStart(2, '0')}`;
          return {
            ...conv,
            lastActive: 'Just now',
            messages: [
              ...conv.messages,
              {
                id: `msg-reply-${Date.now()}`,
                senderId: replySender,
                text: 'Got it! Looks crisp on my end too — let’s sync shortly.',
                timestamp: replyTime,
                status: 'read',
              },
            ],
          };
        })
      );
      soundEngine.play('receive', settings.sound);
    }, 2200);
  };

  const toggleMessageReaction = (conversationId: string, messageId: string, emoji: string) => {
    playSound('like');
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== conversationId) return conv;
        return {
          ...conv,
          messages: conv.messages.map((m) => {
            if (m.id !== messageId) return m;
            const current = m.reactions || [];
            const exists = current.includes(emoji);
            return {
              ...m,
              reactions: exists ? current.filter((e) => e !== emoji) : [...current, emoji],
            };
          }),
        };
      })
    );
  };

  const markConversationRead = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const toggleMuteConversation = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, isMuted: !c.isMuted } : c))
    );
  };

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    playSound('notification');
    showToast('All notifications marked as read');
  };

  const saveDraft = (draft: Omit<DraftItem, 'id' | 'updatedAt'>) => {
    const newDraft: DraftItem = {
      ...draft,
      id: `draft-${Date.now()}`,
      updatedAt: 'Saved just now',
    };
    setDrafts((prev) => [newDraft, ...prev]);
    playSound('save');
    showToast('Draft saved locally', 'success');
  };

  const publishDraft = (draftId: string) => {
    const draft = drafts.find((d) => d.id === draftId);
    if (!draft) return;
    addPost({
      creatorId: currentUserId,
      type: draft.type,
      title: draft.title || undefined,
      caption: draft.caption,
      mediaUrl: draft.thumbnailUrl,
      durationSeconds: draft.type === 'video' ? 420 : undefined,
      durationLabel: draft.type === 'video' ? '7:00' : undefined,
      maxResolution: draft.type === 'video' ? '1080p' : undefined,
      category: draft.category,
      hashtags: draft.hashtags,
      visibility: draft.visibility,
    });
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
  };

  const deleteDraft = (draftId: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    showToast('Draft deleted');
  };

  const updateModerationStatus = (id: string, status: ModerationQueueItem['status']) => {
    setModerationQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    showToast(`Moderation item marked as ${status} (simulated)`, 'info');
  };

  const toggleCreatorStatus = (creatorId: string) => {
    setCreators((prev) =>
      prev.map((c) =>
        c.id === creatorId
          ? { ...c, status: c.status === 'active' ? 'restricted' : 'active' }
          : c
      )
    );
    showToast('Updated account preview state (simulated)', 'info');
  };

  const addSearchHistory = (query: string) => {
    const q = query.trim();
    if (!q) return;
    setRecentSearches((prev) =>
      [q, ...prev.filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(0, 8)
    );
  };

  const removeSearchHistory = (query: string) => {
    setRecentSearches((prev) => prev.filter((q) => q !== query));
  };

  const clearSearchHistory = () => setRecentSearches([]);

  const updateSettings = (updater: (prev: AppSettings) => AppSettings) => {
    setSettings((prev) => updater(prev));
  };

  const blockUser = (creatorId: string) => {
    if (creatorId === currentUserId) return;
    setSettings((prev) => ({
      ...prev,
      blockedUserIds: prev.blockedUserIds.includes(creatorId)
        ? prev.blockedUserIds
        : [...prev.blockedUserIds, creatorId],
    }));
    showToast('Account blocked locally');
  };

  const unblockUser = (creatorId: string) => {
    setSettings((prev) => ({
      ...prev,
      blockedUserIds: prev.blockedUserIds.filter((id) => id !== creatorId),
    }));
    showToast('Account unblocked');
  };

  return (
    <ScrollifyContext.Provider
      value={{
        creators,
        currentUserId,
        currentUser,
        switchUser,
        updateCurrentProfile,
        getCreator,
        followingIds,
        isFollowing,
        toggleFollow,
        posts,
        addPost,
        deletePost,
        shorts,
        likedPostIds,
        likedShortIds,
        toggleLikePost,
        toggleLikeShort,
        savedPostIds,
        savedShortIds,
        toggleSavePost,
        toggleSaveShort,
        collections,
        createCollection,
        togglePostInCollection,
        deleteCollection,
        comments,
        getCommentsForPost,
        addComment,
        communities,
        joinedCommunityIds,
        toggleJoinCommunity,
        conversations,
        typingConversations,
        unreadMessagesCount,
        sendMessage,
        toggleMessageReaction,
        markConversationRead,
        toggleMuteConversation,
        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        drafts,
        saveDraft,
        publishDraft,
        deleteDraft,
        moderationQueue,
        updateModerationStatus,
        toggleCreatorStatus,
        recentSearches,
        addSearchHistory,
        removeSearchHistory,
        clearSearchHistory,
        settings,
        resolvedTheme,
        updateSettings,
        blockUser,
        unblockUser,
        createModalOpen,
        setCreateModalOpen,
        activeCommentsPostId,
        setActiveCommentsPostId,
        playSound,
        toast,
        showToast,
      }}
    >
      {children}
    </ScrollifyContext.Provider>
  );
}

export function useScrollify() {
  const ctx = useContext(ScrollifyContext);
  if (!ctx) throw new Error('useScrollify must be used inside ScrollifyProvider');
  return ctx;
}
