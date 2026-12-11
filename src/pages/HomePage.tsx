import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Clapperboard,
  Compass,
  Eye,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { TRENDING_TOPICS } from '../data/mockData';
import { PostType } from '../types/scrollify';
import { formatCompactNumber } from '../utils/format';
import { BrandLogo } from '../components/BrandLogo';
import { MediaImage } from '../components/MediaImage';
import { PostCard } from '../components/PostCard';

export function HomePage() {
  const {
    posts,
    shorts,
    creators,
    currentUser,
    followingIds,
    isFollowing,
    toggleFollow,
    getCreator,
    setCreateModalOpen,
    settings,
  } = useScrollify();

  const navigate = useNavigate();
  const [feedTab, setFeedTab] = useState<'for-you' | 'following'>('for-you');
  const [typeFilter, setTypeFilter] = useState<'all' | PostType>('all');
  const [isSwitching, setIsSwitching] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const triggerTabTransition = (nextTab: 'for-you' | 'following') => {
    if (nextTab === feedTab) return;
    setIsSwitching(true);
    setFeedTab(nextTab);
    setTimeout(() => setIsSwitching(false), 180);
  };

  // Enforce Content Priority: 1. Regular Videos first -> 2. Reels strip -> 3. Image & Text posts
  const { videoPosts, otherPosts } = useMemo(() => {
    const visible = posts.filter((p) => {
      if (settings.blockedUserIds.includes(p.creatorId)) return false;
      if (feedTab === 'following') {
        if (!followingIds.includes(p.creatorId) && p.creatorId !== currentUser.id) {
          return false;
        }
      }
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      return true;
    });

    const videos = visible.filter((p) => p.type === 'video');
    const others = visible.filter((p) => p.type !== 'video');
    return { videoPosts: videos, otherPosts: others };
  }, [posts, feedTab, followingIds, currentUser.id, typeFilter, settings.blockedUserIds]);

  const recommendedReels = useMemo(() => {
    if (feedTab === 'following') {
      const followed = shorts.filter((s) => followingIds.includes(s.creatorId));
      return followed.length > 0 ? followed : shorts.slice(0, 4);
    }
    return shorts;
  }, [shorts, feedTab, followingIds]);

  const suggestedCreators = useMemo(
    () => creators.filter((c) => c.id !== currentUser.id).slice(0, 4),
    [creators, currentUser.id]
  );

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  const hasAnyContent = videoPosts.length > 0 || otherPosts.length > 0;

  return (
    <div className="mx-auto max-w-[1080px] px-3 sm:px-6 py-3 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,660px)_320px] gap-7 items-start justify-center">
        {/* MAIN FEED STREAM */}
        <div className="min-w-0 space-y-4">
          {/* Mobile + Tablet Compact Header */}
          <header className="sticky top-0 z-20 -mx-3 sm:mx-0 px-3 sm:px-4 pt-2.5 pb-0 sm:rounded-2xl liquid-glass border-x-0 sm:border-x">
            <div className="flex items-center justify-between gap-2 pb-2.5">
              <div className="flex items-center gap-2 md:hidden">
                <BrandLogo size="sm" showWordmark />
              </div>
              <h1 className="hidden md:block font-display text-lg font-bold text-[var(--text-primary)]">
                Home
              </h1>

              <div className="flex items-center gap-1.5">
                <Link
                  to="/ai"
                  aria-label="AI Discovery"
                  title="AI Discovery"
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold text-[var(--accent-blue)] hover:border-[var(--border-strong)]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span className="hidden sm:inline">AI</span>
                </Link>
                <Link
                  to="/explore"
                  aria-label="Explore"
                  title="Explore"
                  className="pressable inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Compass className="h-4 w-4" />
                </Link>
                <Link
                  to="/search"
                  aria-label="Search"
                  title="Search"
                  className="pressable inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
                >
                  <Search className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  aria-label="Create post"
                  className="pressable inline-flex h-9 items-center gap-1.5 rounded-xl scrollify-gradient px-3 text-xs font-semibold text-white shadow-xs cursor-pointer xl:hidden"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Create</span>
                </button>
              </div>
            </div>

            {/* Apple Liquid Segmented Stream Switcher + Content Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] py-2">
              <div
                role="tablist"
                aria-label="Home feed streams"
                className="relative grid grid-cols-2 rounded-full border border-[var(--glass-border)] bg-[var(--bg-elevated)]/80 p-0.5 shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="liquid-tab-lens pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full"
                  style={{ transform: `translateX(${feedTab === 'following' ? '100%' : '0%'})` }}
                />
                {(
                  [
                    { id: 'for-you', label: 'For you' },
                    { id: 'following', label: 'Following' },
                  ] as const
                ).map((t) => {
                  const active = feedTab === t.id;
                  return (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={active}
                      type="button"
                      onClick={() => triggerTabTransition(t.id)}
                      className={`pressable-pill relative z-10 rounded-full px-4 py-1.5 whitespace-nowrap text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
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
                    className={`pressable-pill rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                      typeFilter === f.id
                        ? 'bg-[var(--accent-soft-violet)] text-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]/30'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {/* Creator Spotlights Strip (Instagram-inspired ring shelf) */}
          <section aria-label="Active creators" className="theme-surface rounded-2xl border px-3.5 py-3">
            <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="pressable shrink-0 flex flex-col items-center gap-1.5 w-16 cursor-pointer group"
              >
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-[var(--accent-primary)]/50 bg-[var(--bg-elevated)] group-hover:border-[var(--accent-primary)]">
                  <MediaImage
                    src={currentUser.avatar}
                    alt={currentUser.displayName}
                    className="h-12 w-12 rounded-full object-cover opacity-85"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full scrollify-gradient text-white ring-2 ring-[var(--bg-surface)] shadow-xs">
                    <Plus className="h-3 w-3" />
                  </span>
                </div>
                <span className="w-full truncate text-center text-[11px] font-medium text-[var(--text-secondary)]">
                  Your drop
                </span>
              </button>

              {creators
                .filter((c) => c.id !== currentUser.id)
                .slice(0, 7)
                .map((creator) => {
                  const hasReel = shorts.some((s) => s.creatorId === creator.id);
                  return (
                    <Link
                      key={creator.id}
                      to={
                        hasReel
                          ? `/reels?id=${shorts.find((s) => s.creatorId === creator.id)?.id}`
                          : `/profile/${creator.username}`
                      }
                      className="pressable shrink-0 flex flex-col items-center gap-1.5 w-16 group"
                    >
                      <div className="rounded-full p-[2.5px] bg-gradient-to-tr from-pink-500 via-violet-500 to-sky-400 group-hover:scale-105 transition-transform">
                        <MediaImage
                          src={creator.avatar}
                          alt={creator.displayName}
                          className="h-12 w-12 rounded-full object-cover ring-2 ring-[var(--bg-surface)]"
                        />
                      </div>
                      <span className="w-full truncate text-center text-[11px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                        {creator.displayName.split(' ')[0]}
                      </span>
                    </Link>
                  );
                })}
            </div>
          </section>

          {/* Feed Stream Content */}
          {isSwitching ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="theme-surface rounded-xl border p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full skeleton-shimmer" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-3.5 w-36 rounded skeleton-shimmer" />
                      <div className="h-2.5 w-24 rounded skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="h-3.5 w-5/6 rounded skeleton-shimmer" />
                  <div className="aspect-video w-full rounded-xl skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : !hasAnyContent ? (
            <div className="theme-surface rounded-xl border p-10 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No posts match your current feed filter.
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Follow more creators or switch back to the For you stream.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFeedTab('for-you');
                  setTypeFilter('all');
                }}
                className="pressable mt-4 rounded-xl bg-[var(--btn-solid-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-solid-text)] cursor-pointer"
              >
                Show For you feed
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 1. REGULAR VIDEOS FIRST */}
              {videoPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  compact={settings.appearance.compactFeed}
                />
              ))}

              {/* 2. REELS RECOMMENDATIONS NEXT (shown when viewing All or after videos) */}
              {typeFilter === 'all' && recommendedReels.length > 0 && (
                <section
                  aria-label="Recommended Reels"
                  className="theme-surface rounded-xl border p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clapperboard className="h-4 w-4 text-[var(--accent-pink)]" />
                      <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        Reels for you
                      </h2>
                    </div>
                    <Link
                      to="/reels"
                      className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                    >
                      Open Reels →
                    </Link>
                  </div>

                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory">
                    {recommendedReels.map((reel) => {
                      const rCreator = getCreator(reel.creatorId);
                      return (
                        <Link
                          key={reel.id}
                          to={`/reels?id=${reel.id}`}
                          className="pressable snap-start group relative w-36 sm:w-40 shrink-0 aspect-[9/16] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-black"
                        >
                          <MediaImage
                            src={reel.thumbnailUrl}
                            alt={reel.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                          <span className="font-mono-num absolute top-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                            {reel.durationLabel}
                          </span>
                          <div className="absolute bottom-2.5 left-2.5 right-2.5">
                            <p className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                              {reel.title}
                            </p>
                            <p className="mt-1 text-[10px] text-zinc-300 flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              <span className="font-mono-num">
                                {formatCompactNumber(reel.viewsCount)}
                              </span>
                              <span>· @{rCreator?.username}</span>
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 3. IMAGE & TEXT POSTS */}
              {otherPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  compact={settings.appearance.compactFeed}
                />
              ))}
            </div>
          )}
        </div>

        {/* DESKTOP & IPAD LANDSCAPE DISCOVERY RIGHT RAIL (Scrolls naturally with page) */}
        <aside className="hidden lg:block space-y-4 self-start">
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search Scrollify..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </form>

          {/* Quick Spaces Shortcuts (Explore, Communities, Saved) */}
          <div className="theme-surface rounded-xl border p-3 grid grid-cols-3 gap-2">
            <Link
              to="/explore"
              className="pressable flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <Compass className="h-4 w-4 text-[var(--accent-blue)]" />
              Explore
            </Link>
            <Link
              to="/communities"
              className="pressable flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <Users className="h-4 w-4 text-[var(--accent-primary)]" />
              Spaces
            </Link>
            <Link
              to="/saved"
              className="pressable flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <Bookmark className="h-4 w-4 text-[var(--accent-pink)]" />
              Saved
            </Link>
          </div>

          {/* Trending Topics */}
          <div className="theme-surface rounded-xl border p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]">
                <TrendingUp className="h-4 w-4 text-[var(--accent-pink)]" />
                Trending now
              </h2>
              <Link
                to="/explore"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Explore
              </Link>
            </div>
            <div className="space-y-2">
              {TRENDING_TOPICS.slice(0, 5).map((topic) => (
                <Link
                  key={topic.tag}
                  to={`/search?q=${encodeURIComponent(topic.tag)}`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-[var(--bg-hover)] transition-colors"
                >
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">{topic.category}</p>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{topic.tag}</p>
                    <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
                      {topic.posts}
                    </p>
                  </div>
                  <span className="font-mono-num rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                    {topic.growth}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Suggested Creators */}
          <div className="theme-surface rounded-xl border p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Suggested creators
              </h2>
              <Link
                to="/explore"
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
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
                            <CheckCircle2 className="h-3 w-3 text-[var(--accent-blue)] shrink-0" />
                          )}
                        </div>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {creator.primaryCategory} ·{' '}
                          <span className="font-mono-num">
                            {formatCompactNumber(creator.followersCount)}
                          </span>
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFollow(creator.id)}
                      className={`pressable shrink-0 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                        following
                          ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                          : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] hover:bg-[var(--btn-solid-hover)]'
                      }`}
                    >
                      {following ? 'Following' : 'Follow'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Discovery Card */}
          <div className="theme-surface rounded-xl border p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft-blue)] text-[var(--accent-blue)]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Explainable AI Discovery
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Tune recommendations and preview Scrollify’s 6 AI systems. Private messages stay isolated.
                </p>
                <Link
                  to="/ai"
                  className="mt-2 inline-block text-xs font-semibold text-[var(--accent-primary)] hover:underline"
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
