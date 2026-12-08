import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  AtSign,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  Heart,
  Info,
  Lock,
  MessageCircle,
  Paperclip,
  Reply,
  Search,
  Send,
  Smile,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { ChatMessage, NotificationType } from '../types/scrollify';
import { MediaImage } from '../components/MediaImage';

const QUICK_EMOJIS = ['🔥', '🙌', '💜', '✨', '🎬', '🎧', '🚀', '👏'];
const REACTION_EMOJIS = ['❤️', '🔥', '😂', '👏', '✨'];

const NOTIF_TABS: { id: 'all' | NotificationType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'like', label: 'Likes' },
  { id: 'comment', label: 'Comments' },
  { id: 'follow', label: 'Follows' },
  { id: 'mention', label: 'Mentions' },
  { id: 'reply', label: 'Replies' },
];

export function MessagesPage() {
  const [searchParams] = useSearchParams();
  const targetWith = searchParams.get('with');

  const {
    conversations,
    typingConversations,
    currentUserId,
    getCreator,
    sendMessage,
    toggleMessageReaction,
    markConversationRead,
    toggleMuteConversation,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    isFollowing,
    toggleFollow,
    playSound,
    showToast,
  } = useScrollify();

  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id || '');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [draft, setDraft] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'all' | NotificationType>('all');
  const [reactingMsgId, setReactingMsgId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<ChatMessage['replyTo'] | null>(null);

  // WhatsApp-inspired scroll & keyboard preservation refs
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const isNearBottomRef = useRef(true);
  const pendingForceScrollRef = useRef(false);
  const prevConvIdRef = useRef<string | undefined>(undefined);
  const prevMsgCountRef = useRef<number>(0);

  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);
  const [unreadBelowCount, setUnreadBelowCount] = useState(0);

  useEffect(() => {
    if (!targetWith) return;
    const match = conversations.find(
      (c) => c.type === 'direct' && c.participantIds.includes(targetWith)
    );
    if (match) {
      setSelectedId(match.id);
      setMobileShowChat(true);
      markConversationRead(match.id);
    }
  }, [targetWith, conversations, markConversationRead]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId) || conversations[0],
    [conversations, selectedId]
  );

  const getConversationMeta = (conv: (typeof conversations)[0]) => {
    if (conv.type === 'group') {
      return {
        name: conv.title || 'Group Chat',
        subtitle: `${conv.participantIds.length} members`,
        avatar: getCreator(conv.participantIds.find((id) => id !== currentUserId) || '')?.avatar,
        verified: false,
      };
    }
    const otherId = conv.participantIds.find((id) => id !== currentUserId) || conv.participantIds[0];
    const other = getCreator(otherId);
    return {
      name: other?.displayName || 'Creator',
      subtitle: other ? `@${other.username}` : '',
      avatar: other?.avatar,
      verified: other?.verified || false,
      username: other?.username,
    };
  };

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const meta = getConversationMeta(c);
      return (
        meta.name.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q))
      );
    });
  }, [conversations, searchTerm]);

  const filteredNotifications = useMemo(() => {
    if (notifTab === 'all') return notifications;
    return notifications.filter((n) => n.type === notifTab);
  }, [notifications, notifTab]);

  const activeMeta = activeConversation ? getConversationMeta(activeConversation) : null;
  const isPeerTyping = activeConversation ? Boolean(typingConversations[activeConversation.id]) : false;

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = messagesScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    isNearBottomRef.current = true;
    setShowScrollBottomBtn(false);
    setUnreadBelowCount(0);
  };

  const handleMessagesScroll = () => {
    const el = messagesScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= 88;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setShowScrollBottomBtn(false);
      setUnreadBelowCount(0);
    } else if (distanceFromBottom > 140) {
      setShowScrollBottomBtn(true);
    }
  };

  // Keep newly sent messages visible, reset cleanly on conversation switch, and track unread below
  useLayoutEffect(() => {
    if (!activeConversation) return;
    const convChanged = prevConvIdRef.current !== activeConversation.id;
    const msgCount = activeConversation.messages.length;
    const prevCount = prevMsgCountRef.current;

    if (convChanged) {
      prevConvIdRef.current = activeConversation.id;
      prevMsgCountRef.current = msgCount;
      isNearBottomRef.current = true;
      pendingForceScrollRef.current = false;
      setUnreadBelowCount(0);
      setShowScrollBottomBtn(false);
      setReactingMsgId(null);
      setReplyingTo(null);
      requestAnimationFrame(() => {
        const el = messagesScrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      });
      return;
    }

    if (msgCount > prevCount) {
      const added = activeConversation.messages.slice(prevCount);
      const hasMyNewMsg = added.some((m) => m.senderId === currentUserId);
      const shouldAutoScroll =
        pendingForceScrollRef.current || hasMyNewMsg || isNearBottomRef.current;

      if (shouldAutoScroll) {
        pendingForceScrollRef.current = false;
        requestAnimationFrame(() => scrollToBottom('smooth'));
      } else {
        setUnreadBelowCount((c) => c + added.length);
        setShowScrollBottomBtn(true);
      }
    } else if (isPeerTyping && isNearBottomRef.current) {
      requestAnimationFrame(() => scrollToBottom('smooth'));
    }

    prevMsgCountRef.current = msgCount;
  }, [activeConversation, activeConversation?.messages.length, isPeerTyping, currentUserId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !draft.trim()) return;
    pendingForceScrollRef.current = true;
    sendMessage(activeConversation.id, draft, undefined, replyingTo ?? undefined);
    setDraft('');
    setReplyingTo(null);
    setShowEmojis(false);
    // Preserve native iPad/mobile keyboard focus synchronously
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleSimulateAttachment = () => {
    if (!activeConversation) return;
    pendingForceScrollRef.current = true;
    sendMessage(
      activeConversation.id,
      'Shared a preview clip',
      'Project_Cut_Preview_1080p.mp4 (Simulated)',
      replyingTo ?? undefined
    );
    setReplyingTo(null);
    showToast('Simulated attachment sent', 'info');
    inputRef.current?.focus({ preventScroll: true });
  };

  const iconForNotif = (type: NotificationType) => {
    switch (type) {
      case 'like':
        return <Heart className="h-3.5 w-3.5 text-[var(--accent-pink)] fill-[var(--accent-pink)]" />;
      case 'comment':
        return <MessageCircle className="h-3.5 w-3.5 text-[var(--accent-blue)]" />;
      case 'follow':
        return <UserPlus className="h-3.5 w-3.5 text-[var(--accent-primary)]" />;
      case 'mention':
        return <AtSign className="h-3.5 w-3.5 text-emerald-500" />;
      case 'reply':
        return <CornerDownRight className="h-3.5 w-3.5 text-amber-500" />;
    }
  };

  const latestUnreadNotif = notifications.find((n) => !n.read) || notifications[0];
  const latestNotifActor = latestUnreadNotif ? getCreator(latestUnreadNotif.actorId) : undefined;

  return (
    <div className="mx-auto max-w-[1160px] h-[calc(100dvh-4.15rem-env(safe-area-inset-bottom))] md:h-[calc(100vh-1rem)] flex flex-col px-0 sm:px-4 py-0 sm:py-3 gap-2.5">
      {/* TOP NOTIFICATIONS ENTRY BAR (Accessible right at the top of Messages) */}
      <div className="mx-3 sm:mx-0 mt-2 sm:mt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setNotificationsOpen(true)}
          className="pressable theme-surface flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left hover:border-[var(--border-strong)] cursor-pointer flex-1"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft-pink)] text-[var(--accent-pink)]">
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[var(--accent-pink)] ring-2 ring-[var(--bg-surface)]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Notifications & Activity
                </span>
                {unreadNotificationsCount > 0 && (
                  <span className="font-mono-num rounded-full bg-[var(--accent-pink)] px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadNotificationsCount} new
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {latestNotifActor
                  ? `${latestNotifActor.displayName} ${latestUnreadNotif.text}`
                  : 'Likes, comments, follows, mentions, and replies'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] shrink-0">
            Open
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-[11px] text-emerald-600 dark:text-emerald-300 shrink-0">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <span>Private DMs isolated from AI</span>
        </div>
      </div>

      {/* MAIN MESSAGES SPLIT CONTAINER */}
      <div className="theme-surface flex-1 min-h-0 flex overflow-hidden sm:rounded-2xl border-y sm:border">
        {/* Conversation List */}
        <div
          className={`w-full md:w-80 lg:w-[340px] shrink-0 border-r border-[var(--border-subtle)] flex flex-col ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[var(--border-subtle)] space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-lg font-bold text-[var(--text-primary)]">Messages</h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-500 lg:hidden">
                <Lock className="h-3 w-3" />
                Private
              </span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {filteredConversations.map((conv) => {
              const meta = getConversationMeta(conv);
              const lastMsg = conv.messages[conv.messages.length - 1];
              const isSelected = activeConversation?.id === conv.id;
              const convTyping = Boolean(typingConversations[conv.id]);
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(conv.id);
                    setMobileShowChat(true);
                    markConversationRead(conv.id);
                  }}
                  className={`flex w-full items-center gap-3 p-3.5 text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <div className="relative shrink-0">
                    <MediaImage
                      src={meta.avatar}
                      alt={meta.name}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    {conv.type === 'group' && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white ring-2 ring-[var(--bg-surface)]">
                        <Users className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {meta.name}
                      </span>
                      <span className="font-mono-num text-[10px] text-[var(--text-muted)] shrink-0">
                        {conv.lastActive}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {convTyping ? (
                          <span className="text-[var(--accent-primary)] font-medium">Typing...</span>
                        ) : (
                          lastMsg?.text || 'No messages'
                        )}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="font-mono-num inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-pink)] px-1 text-[10px] font-bold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Thread */}
        {activeConversation && activeMeta ? (
          <div
            className={`flex-1 min-w-0 flex flex-col ${
              mobileShowChat ? 'flex' : 'hidden md:flex'
            }`}
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="pressable md:hidden rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <MediaImage
                  src={activeMeta.avatar}
                  alt={activeMeta.name}
                  className="h-9 w-9 rounded-full object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {activeMeta.username ? (
                      <Link
                        to={`/profile/${activeMeta.username}`}
                        className="truncate text-sm font-semibold text-[var(--text-primary)] hover:underline"
                      >
                        {activeMeta.name}
                      </Link>
                    ) : (
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {activeMeta.name}
                      </span>
                    )}
                    {activeMeta.verified && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isPeerTyping ? (
                      <span className="text-[var(--accent-primary)] font-semibold">Typing...</span>
                    ) : (
                      `${activeMeta.subtitle} · ${
                        activeConversation.isMuted ? 'Muted' : 'Active now'
                      }`
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleMuteConversation(activeConversation.id)}
                  className={`pressable rounded-lg p-2 cursor-pointer ${
                    activeConversation.isMuted
                      ? 'bg-amber-500/15 text-amber-500'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                  title="Mute conversation"
                >
                  <BellOff className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowInfoPanel((s) => !s)}
                  className={`pressable rounded-lg p-2 cursor-pointer ${
                    showInfoPanel
                      ? 'bg-[var(--accent-soft-violet)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                  title="Conversation information"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex">
              <div className="relative flex-1 flex flex-col min-w-0">
                <div className="relative flex-1 min-h-0">
                  <div
                    ref={messagesScrollRef}
                    onScroll={handleMessagesScroll}
                    aria-label="Conversation messages"
                    className="h-full overflow-y-auto overflow-x-hidden px-3 sm:px-4 pt-4 pb-6 overscroll-y-contain"
                  >
                    {activeConversation.messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl liquid-glass mb-3 text-[var(--accent-primary)]">
                          <MessageCircle className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          Start the conversation
                        </p>
                        <p className="mt-1 text-xs text-[var(--text-muted)] max-w-xs">
                          Private messages stay isolated from AI indexing and recommendations.
                        </p>
                      </div>
                    ) : (
                      activeConversation.messages.map((msg, msgIdx) => {
                        const isMine = msg.senderId === currentUserId;
                        const prevMsg = msgIdx > 0 ? activeConversation.messages[msgIdx - 1] : null;
                        const sameSenderAsPrev = Boolean(prevMsg && prevMsg.senderId === msg.senderId);
                        const sender = getCreator(msg.senderId);
                        const pickerOpen = reactingMsgId === msg.id;

                        return (
                          <div
                            key={msg.id}
                            className={`group flex flex-col ${
                              isMine ? 'animate-msg-send items-end' : 'animate-bubble-in items-start'
                            } ${msgIdx === 0 ? '' : sameSenderAsPrev ? 'mt-1.5' : 'mt-3.5'}`}
                          >
                            {!isMine && !sameSenderAsPrev && activeConversation.type === 'group' && sender && (
                              <span className="mb-1 ml-1.5 text-[10px] font-semibold text-[var(--text-muted)]">
                                {sender.displayName}
                              </span>
                            )}

                            <div
                              onTouchStart={() => {
                                if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                                longPressTimerRef.current = window.setTimeout(() => {
                                  setReactingMsgId(msg.id);
                                }, 420);
                              }}
                              onTouchEnd={() => {
                                if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                              }}
                              onTouchMove={() => {
                                if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
                              }}
                              className="relative flex items-center gap-1 max-w-[84%] sm:max-w-[78%] min-w-0"
                            >
                              {isMine && (
                                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                  <button
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                      setReplyingTo({
                                        id: msg.id,
                                        senderName: 'You',
                                        text: msg.text,
                                      });
                                      inputRef.current?.focus({ preventScroll: true });
                                    }}
                                    className="pressable rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                                    aria-label="Reply to message"
                                    title="Reply"
                                  >
                                    <Reply className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReactingMsgId(pickerOpen ? null : msg.id)}
                                    className="pressable rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                                    aria-label="React to message"
                                    title="React"
                                  >
                                    <Smile className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}

                              <div
                                onDoubleClick={() =>
                                  toggleMessageReaction(activeConversation.id, msg.id, '❤️')
                                }
                                className={`min-w-0 max-w-full overflow-hidden px-3.5 py-2.5 text-sm leading-relaxed cursor-pointer select-text transition-transform duration-150 ${
                                  isMine
                                    ? 'chat-bubble-outgoing text-white rounded-[20px] rounded-br-[6px]'
                                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[20px] rounded-bl-[6px] shadow-xs'
                                }`}
                              >
                                {msg.replyTo && (
                                  <div
                                    className={`mb-1.5 min-w-0 max-w-full overflow-hidden rounded-lg border-l-2 px-2.5 py-1 text-[11px] ${
                                      isMine
                                        ? 'border-white/75 bg-black/20 text-white/90'
                                        : 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                                    }`}
                                  >
                                    <p className="font-semibold truncate">{msg.replyTo.senderName}</p>
                                    <p className="line-clamp-2 break-words opacity-85">{msg.replyTo.text}</p>
                                  </div>
                                )}
                                <p className="break-words">{msg.text}</p>
                                {msg.attachment && (
                                  <div
                                    className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium border ${
                                      isMine
                                        ? 'bg-black/20 text-white border-white/20'
                                        : 'bg-[var(--bg-surface)] text-[var(--accent-blue)] border-[var(--border-subtle)]'
                                    }`}
                                  >
                                    📎 {msg.attachment.label}
                                  </div>
                                )}
                              </div>

                              {!isMine && (
                                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                  <button
                                    type="button"
                                    onClick={() => setReactingMsgId(pickerOpen ? null : msg.id)}
                                    className="pressable rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                                    aria-label="React to message"
                                    title="React"
                                  >
                                    <Smile className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                      setReplyingTo({
                                        id: msg.id,
                                        senderName: sender?.displayName || activeMeta.name,
                                        text: msg.text,
                                      });
                                      inputRef.current?.focus({ preventScroll: true });
                                    }}
                                    className="pressable rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                                    aria-label="Reply to message"
                                    title="Reply"
                                  >
                                    <Reply className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}

                              {/* Animated Reaction Picker */}
                              {pickerOpen && (
                                <div
                                  onMouseLeave={() => setReactingMsgId(null)}
                                  className={`animate-modal-in absolute ${
                                    msgIdx < 2 ? 'top-full mt-1.5' : '-top-10'
                                  } z-20 flex items-center gap-1 rounded-full liquid-glass-strong px-2 py-1 ${
                                    isMine ? 'right-0' : 'left-0'
                                  }`}
                                >
                                  {REACTION_EMOJIS.map((emoji) => (
                                    <button
                                      key={emoji}
                                      type="button"
                                      onClick={() => {
                                        toggleMessageReaction(activeConversation.id, msg.id, emoji);
                                        setReactingMsgId(null);
                                      }}
                                      className="pressable rounded-full p-1 text-sm hover:scale-125 transition-transform cursor-pointer"
                                    >
                                      {emoji}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Reactions + Timestamp + Delivered/Read State */}
                            <div className="mt-1 flex items-center gap-1.5 px-1">
                              {msg.reactions && msg.reactions.length > 0 && (
                                <div className="flex items-center gap-1">
                                  {msg.reactions.map((r) => (
                                    <button
                                      key={r}
                                      type="button"
                                      onClick={() =>
                                        toggleMessageReaction(activeConversation.id, msg.id, r)
                                      }
                                      className="animate-heart-pop rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] cursor-pointer"
                                    >
                                      {r}
                                    </button>
                                  ))}
                                </div>
                              )}
                              <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                                {msg.timestamp}
                              </span>
                              {isMine && (
                                <span className="text-[10px] text-[var(--text-muted)] inline-flex items-center transition-opacity duration-200">
                                  {msg.status === 'sending' ? (
                                    <span className="italic">Sending...</span>
                                  ) : msg.status === 'delivered' ? (
                                    <Check className="h-3 w-3" />
                                  ) : (
                                    <CheckCheck className="h-3 w-3 text-[var(--accent-blue)]" />
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* Animated Typing Indicator Bubble */}
                    {isPeerTyping && (
                      <div className="mt-3 flex items-start animate-bubble-in">
                        <div className="flex items-center gap-1.5 rounded-[20px] rounded-bl-[6px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)] animate-typing-dot"
                            style={{ animationDelay: '0ms' }}
                          />
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)] animate-typing-dot"
                            style={{ animationDelay: '160ms' }}
                          />
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[var(--text-muted)] animate-typing-dot"
                            style={{ animationDelay: '320ms' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* WhatsApp-Inspired Floating Latest-Message Arrow */}
                  {showScrollBottomBtn && activeConversation.messages.length > 0 && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => scrollToBottom('smooth')}
                      aria-label="Scroll to latest message"
                      className="animate-modal-in pressable-pill absolute bottom-3.5 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full liquid-glass-strong text-[var(--text-primary)] cursor-pointer"
                    >
                      <ChevronDown className="h-5 w-5" />
                      {unreadBelowCount > 0 && (
                        <span className="font-mono-num absolute -top-2 -right-1 min-w-5 h-5 rounded-full scrollify-gradient px-1.5 text-[10px] font-bold text-white flex items-center justify-center shadow-md">
                          {unreadBelowCount}
                        </span>
                      )}
                    </button>
                  )}
                </div>

                {/* Liquid Glass Composer */}
                <div className="relative border-t border-[var(--glass-border)] p-3 liquid-glass rounded-none border-x-0 border-b-0">
                  {replyingTo && (
                    <div className="animate-modal-in mb-2 flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-2 text-xs">
                      <div className="min-w-0 border-l-2 border-[var(--accent-primary)] pl-2.5">
                        <p className="font-semibold text-[var(--accent-primary)] truncate">
                          Replying to {replyingTo.senderName}
                        </p>
                        <p className="text-[var(--text-secondary)] truncate">{replyingTo.text}</p>
                      </div>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setReplyingTo(null)}
                        aria-label="Cancel reply"
                        className="pressable rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {showEmojis && (
                    <div className="animate-modal-in mb-2 flex items-center gap-1.5 rounded-2xl liquid-glass-strong p-2 w-fit">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setDraft((d) => `${d}${em}`)}
                          className="pressable rounded-lg p-1.5 text-base hover:bg-[var(--bg-hover)] cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSend} className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowEmojis((s) => !s)}
                      className="pressable shrink-0 rounded-xl p-1.5 sm:p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label="Insert emoji"
                    >
                      <Smile className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={handleSimulateAttachment}
                      className="pressable shrink-0 rounded-xl p-1.5 sm:p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label="Send simulated attachment"
                    >
                      <Paperclip className="h-5 w-5" />
                    </button>
                    <input
                      ref={inputRef}
                      type="text"
                      enterKeyHint="send"
                      autoComplete="off"
                      value={draft}
                      onChange={(e) => {
                        setDraft(e.target.value);
                        playSound('typing');
                      }}
                      placeholder="Message..."
                      className="min-w-0 flex-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]/85 px-3.5 sm:px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      onMouseDown={(e) => e.preventDefault()}
                      onPointerDown={(e) => e.preventDefault()}
                      aria-disabled={!draft.trim()}
                      className={`pressable-pill shrink-0 inline-flex items-center justify-center rounded-2xl scrollify-gradient px-3.5 sm:px-4 py-2.5 text-white shadow-sm cursor-pointer transition-opacity ${
                        !draft.trim() ? 'opacity-45' : 'opacity-100'
                      }`}
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>

              {/* Conversation Info Panel */}
              {showInfoPanel && (
                <div className="animate-drawer-right hidden lg:flex w-64 shrink-0 flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 space-y-4 overflow-y-auto">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Conversation Info
                  </h3>
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                      Participants ({activeConversation.participantIds.length})
                    </p>
                    {activeConversation.participantIds.map((pid) => {
                      const p = getCreator(pid);
                      if (!p) return null;
                      return (
                        <Link
                          key={pid}
                          to={`/profile/${p.username}`}
                          className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-[var(--bg-hover)]"
                        >
                          <MediaImage
                            src={p.avatar}
                            alt={p.displayName}
                            className="h-7 w-7 rounded-full object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {p.displayName}
                            </p>
                            <p className="truncate text-[10px] text-[var(--text-muted)]">
                              @{p.username}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-[11px] text-emerald-700 dark:text-emerald-200">
                    No AI indexing, recommendation profiling, or search training is permitted on private threads.
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-[var(--text-muted)]">
            Select a conversation to start messaging.
          </div>
        )}
      </div>

      {/* LIQUID GLASS NOTIFICATIONS MODAL/DRAWER */}
      {notificationsOpen && (
        <div
          onClick={() => setNotificationsOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer-up flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl liquid-glass-strong"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-[var(--accent-pink)]" />
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Notifications
                </h2>
                {unreadNotificationsCount > 0 && (
                  <span className="font-mono-num rounded-full bg-[var(--accent-pink)] px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadNotificationsCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="pressable rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Mark all read
                </button>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  className="pressable rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  aria-label="Close notifications"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] px-4 py-2.5">
              {NOTIF_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setNotifTab(t.id)}
                  className={`pressable shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer ${
                    notifTab === t.id
                      ? 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
              {filteredNotifications.length === 0 ? (
                <div className="p-10 text-center text-sm text-[var(--text-muted)]">
                  No notifications in this category.
                </div>
              ) : (
                filteredNotifications.map((item) => {
                  const actor = getCreator(item.actorId);
                  if (!actor) return null;
                  const following = isFollowing(actor.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => markNotificationRead(item.id)}
                      className={`flex items-start justify-between gap-3 p-4 transition-colors cursor-pointer ${
                        !item.read ? 'bg-[var(--accent-soft-violet)]' : 'hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="mt-1 shrink-0">{iconForNotif(item.type)}</div>
                        <Link
                          to={`/profile/${actor.username}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setNotificationsOpen(false);
                          }}
                          className="shrink-0"
                        >
                          <MediaImage
                            src={actor.avatar}
                            alt={actor.displayName}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        </Link>
                        <div className="min-w-0">
                          <p className="text-sm text-[var(--text-secondary)] leading-snug">
                            <Link
                              to={`/profile/${actor.username}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setNotificationsOpen(false);
                              }}
                              className="font-semibold text-[var(--text-primary)] hover:underline"
                            >
                              {actor.displayName}
                            </Link>{' '}
                            {item.text}
                          </p>
                          {item.previewText && (
                            <p className="mt-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                              {item.previewText}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                            <span>{item.timestamp}</span>
                            {item.postId && (
                              <Link
                                to={item.postId.includes('vid') ? `/watch/${item.postId}` : '/'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNotificationsOpen(false);
                                }}
                                className="font-semibold text-[var(--accent-primary)] hover:underline"
                              >
                                View item →
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.type === 'follow' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFollow(actor.id);
                            }}
                            className={`pressable rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                              following
                                ? 'border border-[var(--border-strong)] text-[var(--text-secondary)]'
                                : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                            }`}
                          >
                            {following ? 'Following' : 'Follow back'}
                          </button>
                        )}
                        {!item.read && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-pink)]" />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
