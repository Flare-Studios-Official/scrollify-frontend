import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BellOff,
  CheckCircle2,
  Info,
  Lock,
  Paperclip,
  Search,
  Send,
  Smile,
  Users,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { MediaImage } from '../components/MediaImage';

const QUICK_EMOJIS = ['🔥', '🙌', '💜', '✨', '🎬', '🎧', '🚀', '👏'];

export function MessagesPage() {
  const [searchParams] = useSearchParams();
  const targetWith = searchParams.get('with');

  const {
    conversations,
    currentUserId,
    getCreator,
    sendMessage,
    markConversationRead,
    toggleMuteConversation,
    showToast,
  } = useScrollify();

  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id || '');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [draft, setDraft] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [showInfoPanel, setShowInfoPanel] = useState(false);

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

  const activeMeta = activeConversation ? getConversationMeta(activeConversation) : null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !draft.trim()) return;
    sendMessage(activeConversation.id, draft);
    setDraft('');
    setShowEmojis(false);
  };

  const handleSimulateAttachment = () => {
    if (!activeConversation) return;
    sendMessage(
      activeConversation.id,
      'Shared a preview clip',
      'Project_Cut_Preview_1080p.mp4 (Simulated)'
    );
    showToast('Simulated attachment sent', 'info');
  };

  return (
    <div className="mx-auto max-w-[1280px] h-[calc(100vh-53px)] md:h-screen flex flex-col px-0 sm:px-4 py-0 sm:py-4">
      <div className="mx-3 sm:mx-0 mt-2 sm:mt-0 mb-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-[11px] text-emerald-200">
        <span className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span>
            <strong>Private Messaging Boundary:</strong> Private DMs & group chats are permanently isolated from all AI recommendation, search, and analytics systems.
          </span>
        </span>
      </div>

      <div className="flex-1 min-h-0 flex overflow-hidden sm:rounded-2xl border-y sm:border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div
          className={`w-full md:w-80 lg:w-96 shrink-0 border-r border-[var(--border-subtle)] flex flex-col ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[var(--border-subtle)] space-y-3">
            <h1 className="font-display text-lg font-bold text-[var(--text-primary)]">Messages</h1>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
            {filteredConversations.map((conv) => {
              const meta = getConversationMeta(conv);
              const lastMsg = conv.messages[conv.messages.length - 1];
              const isSelected = activeConversation?.id === conv.id;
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
                    isSelected ? 'bg-[var(--bg-elevated)]' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="relative shrink-0">
                    <MediaImage
                      src={meta.avatar}
                      alt={meta.name}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    {conv.type === 'group' && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-white ring-2 ring-[var(--bg-surface)]">
                        <Users className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {meta.name}
                      </span>
                      <span className="text-[10px] text-zinc-500 shrink-0">{conv.lastActive}</span>
                    </div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-zinc-400">
                        {lastMsg?.text || 'No messages'}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white">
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

        {activeConversation && activeMeta ? (
          <div
            className={`flex-1 min-w-0 flex flex-col ${
              mobileShowChat ? 'flex' : 'hidden md:flex'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="md:hidden rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 cursor-pointer"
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
                    {activeMeta.verified && <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />}
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    {activeMeta.subtitle} · {activeConversation.isMuted ? 'Muted' : 'Simulated local chat'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleMuteConversation(activeConversation.id)}
                  className={`rounded-lg p-2 text-xs cursor-pointer ${
                    activeConversation.isMuted
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'text-zinc-400 hover:bg-white/5'
                  }`}
                  title="Mute conversation"
                >
                  <BellOff className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowInfoPanel((s) => !s)}
                  className={`rounded-lg p-2 cursor-pointer ${
                    showInfoPanel
                      ? 'bg-violet-500/15 text-violet-300'
                      : 'text-zinc-400 hover:bg-white/5'
                  }`}
                  title="Conversation information"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 flex">
              <div className="flex-1 flex flex-col min-w-0">
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {activeConversation.messages.map((msg) => {
                    const isMine = msg.senderId === currentUserId;
                    const sender = getCreator(msg.senderId);
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        {!isMine && activeConversation.type === 'group' && sender && (
                          <span className="mb-1 ml-1 text-[10px] font-medium text-zinc-400">
                            {sender.displayName}
                          </span>
                        )}
                        <div
                          className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isMine
                              ? 'bg-violet-600 text-white rounded-br-sm'
                              : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-zinc-200 rounded-bl-sm'
                          }`}
                        >
                          <p>{msg.text}</p>
                          {msg.attachment && (
                            <div className="mt-2 rounded-lg bg-black/30 px-2.5 py-1.5 text-[11px] font-medium text-sky-300 border border-white/10">
                              📎 {msg.attachment.label}
                            </div>
                          )}
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-zinc-500">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="relative border-t border-[var(--border-subtle)] p-3 bg-[var(--bg-elevated)]/40">
                  {showEmojis && (
                    <div className="mb-2 flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 w-fit">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setDraft((d) => `${d}${em}`)}
                          className="rounded-lg p-1.5 text-base hover:bg-white/10 cursor-pointer"
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleSend} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEmojis((s) => !s)}
                      className="rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white cursor-pointer"
                      aria-label="Insert emoji"
                    >
                      <Smile className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSimulateAttachment}
                      className="rounded-xl p-2 text-zinc-400 hover:bg-white/5 hover:text-white cursor-pointer"
                      aria-label="Send simulated attachment"
                    >
                      <Paperclip className="h-5 w-5" />
                    </button>
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write a private message..."
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      className="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-2.5 text-white hover:bg-violet-500 disabled:opacity-40 cursor-pointer"
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>

              {showInfoPanel && (
                <div className="hidden lg:flex w-64 shrink-0 flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4 space-y-4 overflow-y-auto">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Conversation Info
                  </h3>
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-semibold text-zinc-400">
                      Participants ({activeConversation.participantIds.length})
                    </p>
                    {activeConversation.participantIds.map((pid) => {
                      const p = getCreator(pid);
                      if (!p) return null;
                      return (
                        <Link
                          key={pid}
                          to={`/profile/${p.username}`}
                          className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-white/5"
                        >
                          <MediaImage
                            src={p.avatar}
                            alt={p.displayName}
                            className="h-7 w-7 rounded-full object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                              {p.displayName}
                            </p>
                            <p className="truncate text-[10px] text-zinc-500">@{p.username}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-[11px] text-emerald-200">
                    No AI indexing, recommendation profiling, or search training is permitted on private threads.
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-zinc-500">
            Select a conversation to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
