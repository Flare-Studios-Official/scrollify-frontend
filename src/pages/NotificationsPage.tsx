import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AtSign,
  Bell,
  CheckCheck,
  CornerDownRight,
  Heart,
  MessageCircle,
  UserPlus,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { NotificationType } from '../types/scrollify';
import { MediaImage } from '../components/MediaImage';

const FILTER_TABS: { id: 'all' | NotificationType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'like', label: 'Likes' },
  { id: 'comment', label: 'Comments' },
  { id: 'follow', label: 'Follows' },
  { id: 'mention', label: 'Mentions' },
  { id: 'reply', label: 'Replies' },
];

export function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    getCreator,
    isFollowing,
    toggleFollow,
  } = useScrollify();

  const [activeTab, setActiveTab] = useState<'all' | NotificationType>('all');

  const filtered = useMemo(() => {
    if (activeTab === 'all') return notifications;
    return notifications.filter((n) => n.type === activeTab);
  }, [notifications, activeTab]);

  const iconForType = (type: NotificationType) => {
    switch (type) {
      case 'like':
        return <Heart className="h-4 w-4 text-pink-500 fill-pink-500" />;
      case 'comment':
        return <MessageCircle className="h-4 w-4 text-sky-400" />;
      case 'follow':
        return <UserPlus className="h-4 w-4 text-violet-400" />;
      case 'mention':
        return <AtSign className="h-4 w-4 text-emerald-400" />;
      case 'reply':
        return <CornerDownRight className="h-4 w-4 text-amber-400" />;
    }
  };

  return (
    <div className="mx-auto max-w-[820px] px-3 sm:px-6 py-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
            <Bell className="h-6 w-6 text-pink-400" />
            Notifications
            {unreadNotificationsCount > 0 && (
              <span className="rounded-full bg-pink-500 px-2.5 py-0.5 text-xs font-bold text-white">
                {unreadNotificationsCount} new
              </span>
            )}
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            Activity across your videos, posts, comments, and followers.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-[var(--border-strong)] cursor-pointer"
        >
          <CheckCheck className="h-4 w-4 text-violet-400" />
          Mark all read
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {FILTER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-black'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-zinc-300 hover:border-[var(--border-strong)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((item) => {
            const actor = getCreator(item.actorId);
            if (!actor) return null;
            const following = isFollowing(actor.id);
            return (
              <div
                key={item.id}
                onClick={() => markNotificationRead(item.id)}
                className={`flex items-start justify-between gap-3 p-4 transition-colors cursor-pointer ${
                  !item.read ? 'bg-violet-500/[0.06]' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-1 shrink-0">{iconForType(item.type)}</div>
                  <Link
                    to={`/profile/${actor.username}`}
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0"
                  >
                    <MediaImage
                      src={actor.avatar}
                      alt={actor.displayName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  </Link>
                  <div className="min-w-0">
                    <p className="text-sm text-zinc-200 leading-snug">
                      <Link
                        to={`/profile/${actor.username}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-semibold text-[var(--text-primary)] hover:underline"
                      >
                        {actor.displayName}
                      </Link>{' '}
                      {item.text}
                    </p>
                    {item.previewText && (
                      <p className="mt-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-zinc-300">
                        {item.previewText}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center gap-3 text-[11px] text-zinc-500">
                      <span>{item.timestamp}</span>
                      {item.postId && (
                        <Link
                          to={item.postId.includes('vid') ? `/watch/${item.postId}` : '/'}
                          onClick={(e) => e.stopPropagation()}
                          className="text-violet-400 hover:underline"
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
                      className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                        following
                          ? 'border border-[var(--border-strong)] text-zinc-300'
                          : 'bg-white text-black'
                      }`}
                    >
                      {following ? 'Following' : 'Follow back'}
                    </button>
                  )}
                  {!item.read && (
                    <span className="h-2.5 w-2.5 rounded-full bg-pink-500" title="Unread" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
