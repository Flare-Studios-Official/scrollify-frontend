import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Search,
  Sparkles,
  TrendingUp,
  Type,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { TRENDING_TOPICS } from '../data/mockData';
import { PostType } from '../types/scrollify';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';
import { PostCard } from '../components/PostCard';

export function HomePage() {
  const {
    posts,
    creators,
    currentUser,
    followingIds,
    isFollowing,
    toggleFollow,
    setCreateModalOpen,
    settings,
  } = useScrollify();

  const navigate = useNavigate();
  const [feedTab, setFeedTab] = useState<'for-you' | 'following'>('for-you');
  const [typeFilter, setTypeFilter] = useState<'all' | PostType>('all');
  const [quickQuery, setQuickQuery] = useState('');

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (settings.blockedUserIds.includes(p.creatorId)) return false;
      if (feedTab === 'following') {
        if (!followingIds.includes(p.creatorId) && p.creatorId !== currentUser.id) {
          return false;
        }
      }
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      return true;
    });
  }, [posts, feedTab, followingIds, currentUser.id, typeFilter, settings.blockedUserIds]);

  const suggestedCreators = useMemo(
    () => creators.filter((c) => c.id !== currentUser.id).slice(0, 4),
    [creators, currentUser.id]
  );

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  return (
    <div className="mx-auto max-w-[1220px] px-3 sm:px-6 py-4 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="sticky top-[53px] md:top-0 z-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md p-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFeedTab('for-you')}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  feedTab === 'for-you'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                For You
              </button>
              <button
                type="button"
                onClick={() => setFeedTab('following')}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  feedTab === 'following'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Following
              </button>
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'video', label: 'Videos' },
                  { id: 'image', label: 'Images' },
                  { id: 'text', label: 'Text' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTypeFilter(f.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    typeFilter === f.id
                      ? 'bg-violet-500/20 text-violet-300'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-3">
              <MediaImage
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="h-10 w-10 rounded-full object-cover shrink-0"
              />
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-left text-sm text-zinc-400 hover:border-[var(--border-strong)] hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Share a video, visual, or thought with Scrollify, {currentUser.displayName.split(' ')[0]}...
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  <Film className="h-4 w-4 text-pink-400" />
                  Video (1080p)
                </button>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  <ImageIcon className="h-4 w-4 text-sky-400" />
                  Image
                </button>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  <Type className="h-4 w-4 text-violet-400" />
                  Text Post
                </button>
              </div>
              <span className="text-[11px] text-zinc-500">Local prototype composer</span>
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <p className="text-sm font-medium text-zinc-300">
                No posts match your current feed filter.
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Follow more creators or switch back to the For You feed.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFeedTab('for-you');
                  setTypeFilter('all');
                }}
                className="mt-4 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
              >
                Show For You Feed
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  compact={settings.appearance.compactFeed}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="hidden lg:block lg:col-span-4 space-y-4 sticky top-6">
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search creators, videos, topics..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
            />
          </form>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]">
                <TrendingUp className="h-4 w-4 text-pink-400" />
                Trending Worldwide
              </h2>
              <Link to="/explore" className="text-xs text-violet-400 hover:underline">
                Explore
              </Link>
            </div>
            <div className="space-y-2.5">
              {TRENDING_TOPICS.map((topic) => (
                <Link
                  key={topic.tag}
                  to={`/search?q=${encodeURIComponent(topic.tag)}`}
                  className="flex items-center justify-between rounded-xl px-2.5 py-2 hover:bg-white/5 transition-colors"
                >
                  <div>
                    <p className="text-[11px] text-zinc-500">{topic.category}</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {topic.tag}
                    </p>
                    <p className="text-[11px] text-zinc-500">{topic.posts}</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400">
                    {topic.growth}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Suggested Creators
              </h2>
              <Link to="/explore" className="text-xs text-violet-400 hover:underline">
                See all
              </Link>
            </div>
            <div className="space-y-3">
              {suggestedCreators.map((creator) => {
                const following = isFollowing(creator.id);
                return (
                  <div key={creator.id} className="flex items-center justify-between gap-2.5">
                    <Link
                      to={`/profile/${creator.username}`}
                      className="flex items-center gap-2.5 min-w-0"
                    >
                      <MediaImage
                        src={creator.avatar}
                        alt={creator.displayName}
                        className="h-9 w-9 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="truncate text-xs font-semibold text-[var(--text-primary)] hover:underline">
                            {creator.displayName}
                          </p>
                          {creator.verified && (
                            <CheckCircle2 className="h-3 w-3 text-sky-400 shrink-0" />
                          )}
                        </div>
                        <p className="truncate text-[11px] text-zinc-500">
                          {creator.primaryCategory} · {formatCompactNumber(creator.followersCount)}
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFollow(creator.id)}
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        following
                          ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-zinc-300'
                          : 'bg-white text-black hover:bg-zinc-200'
                      }`}
                    >
                      {following ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Explainable AI Feed Controls
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  Tune topic weights and preview Scrollify’s 6 planned AI systems without touching private messages.
                </p>
                <Link
                  to="/ai"
                  className="mt-2 inline-block text-xs font-medium text-violet-400 hover:underline"
                >
                  Open AI Hub →
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
