import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Compass,
  Eye,
  Flame,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { CATEGORIES, TRENDING_TOPICS } from '../data/mockData';
import { Category } from '../types/scrollify';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

export function ExplorePage() {
  const { posts, shorts, creators, getCreator, isFollowing, toggleFollow, currentUserId } =
    useScrollify();
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  const filteredShorts = useMemo(() => {
    if (selectedCategory === 'All') return shorts;
    return shorts.filter((s) => s.category === selectedCategory);
  }, [shorts, selectedCategory]);

  const heroVideo =
    filteredPosts.find((p) => p.type === 'video') ||
    posts.find((p) => p.type === 'video')!;

  const heroCreator = getCreator(heroVideo.creatorId);
  const secondaryGridPosts = filteredPosts.filter((p) => p.id !== heroVideo.id);

  return (
    <div className="mx-auto max-w-[1260px] px-3 sm:px-6 py-5 space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
              <Compass className="h-6 w-6 text-sky-400" />
              Explore Scrollify
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">
              Curated trending videos, creators, Shorts, and visual stories across every culture.
            </p>
          </div>
          <Link
            to="/search"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-zinc-300 hover:border-[var(--border-strong)] hover:text-white"
          >
            Advanced Search
          </Link>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white text-black'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-zinc-300 hover:border-[var(--border-strong)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Link
          to={`/watch/${heroVideo.id}`}
          className="lg:col-span-8 group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black min-h-[280px] sm:min-h-[340px]"
        >
          <MediaImage
            src={heroVideo.mediaUrl}
            alt={heroVideo.title || heroVideo.caption}
            className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full scrollify-gradient px-3 py-1 text-[11px] font-semibold text-white">
              <Flame className="h-3.5 w-3.5" />
              Trending Spotlight
            </span>
            <span className="rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
              {heroVideo.category}
            </span>
          </div>
          <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                {heroVideo.title || heroVideo.caption}
              </h2>
              {heroCreator && (
                <div className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
                  <MediaImage
                    src={heroCreator.avatar}
                    alt={heroCreator.displayName}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                  <span className="font-medium text-white">{heroCreator.displayName}</span>
                  <span>·</span>
                  <span>{formatCompactNumber(heroVideo.viewsCount)} views</span>
                  {heroVideo.durationLabel && (
                    <>
                      <span>·</span>
                      <span className="font-mono">{heroVideo.durationLabel}</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="inline-flex items-center gap-2 self-start sm:self-end rounded-xl bg-white px-4 py-2 text-xs font-bold text-black">
              <Play className="h-3.5 w-3.5 fill-black" />
              Watch Now
            </div>
          </div>
        </Link>

        <div className="lg:col-span-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <TrendingUp className="h-4 w-4 text-violet-400" />
              Popular Topics
            </h2>
            <div className="mt-4 space-y-2.5">
              {TRENDING_TOPICS.map((topic, idx) => (
                <Link
                  key={topic.tag}
                  to={`/search?q=${encodeURIComponent(topic.tag)}`}
                  className="flex items-center justify-between rounded-xl border border-transparent bg-[var(--bg-elevated)]/60 px-3 py-2.5 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-zinc-500">0{idx + 1}</span>
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {topic.tag}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {topic.category} · {topic.posts}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-400">
                    {topic.growth}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Trending Creators
          </h2>
          <span className="text-xs text-zinc-500">Rising voices this week</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {creators
            .filter((c) => selectedCategory === 'All' || c.primaryCategory === selectedCategory)
            .slice(0, 4)
            .map((creator) => {
              const following = isFollowing(creator.id);
              const isSelf = creator.id === currentUserId;
              return (
                <div
                  key={creator.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-20 w-full overflow-hidden bg-zinc-900">
                      <MediaImage
                        src={creator.coverImage}
                        alt={creator.displayName}
                        className="h-full w-full object-cover opacity-80"
                      />
                    </div>
                    <div className="px-4 pb-4 -mt-6 relative">
                      <Link to={`/profile/${creator.username}`}>
                        <MediaImage
                          src={creator.avatar}
                          alt={creator.displayName}
                          className="h-12 w-12 rounded-full object-cover ring-2 ring-[var(--bg-surface)]"
                        />
                      </Link>
                      <div className="mt-2 flex items-center gap-1">
                        <Link
                          to={`/profile/${creator.username}`}
                          className="font-semibold text-sm text-[var(--text-primary)] hover:underline truncate"
                        >
                          {creator.displayName}
                        </Link>
                        {creator.verified && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-500">
                        @{creator.username} · {creator.primaryCategory}
                      </p>
                      <p className="mt-2 text-xs text-zinc-400 line-clamp-2">{creator.bio}</p>
                    </div>
                  </div>
                  <div className="border-t border-[var(--border-subtle)] px-4 py-2.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                      {formatCompactNumber(creator.followersCount)} followers
                    </span>
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => toggleFollow(creator.id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                          following
                            ? 'border border-[var(--border-strong)] text-zinc-300'
                            : 'bg-white text-black hover:bg-zinc-200'
                        }`}
                      >
                        {following ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {filteredShorts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Shorts Picked For You
            </h2>
            <Link to="/shorts" className="text-xs font-medium text-violet-400 hover:underline">
              Open Vertical Feed →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {filteredShorts.map((short) => {
              const sCreator = getCreator(short.creatorId);
              return (
                <Link
                  key={short.id}
                  to={`/shorts?id=${short.id}`}
                  className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black"
                >
                  <MediaImage
                    src={short.thumbnailUrl}
                    alt={short.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                  <span className="absolute top-2.5 right-2.5 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-white">
                    {short.durationLabel}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-xs font-semibold text-white line-clamp-2 leading-snug">
                      {short.title}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-300 flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {formatCompactNumber(short.viewsCount)} · @{sCreator?.username}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Recommended Visuals & Deep Dives
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            {secondaryGridPosts.length} items
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {secondaryGridPosts.map((post) => {
            const creator = getCreator(post.creatorId);
            if (!creator) return null;
            return (
              <div
                key={post.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden hover:border-[var(--border-strong)] transition-colors"
              >
                <div>
                  {post.mediaUrl ? (
                    <Link
                      to={post.type === 'video' ? `/watch/${post.id}` : `/profile/${creator.username}`}
                      className="relative block aspect-video bg-black overflow-hidden group"
                    >
                      <MediaImage
                        src={post.mediaUrl}
                        alt={post.title || post.caption}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {post.type === 'video' && (
                        <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-0.5 font-mono text-[11px] text-white">
                          {post.durationLabel}
                        </span>
                      )}
                    </Link>
                  ) : (
                    <div className="bg-gradient-to-br from-violet-950/40 via-[var(--bg-elevated)] to-sky-950/30 p-5 border-b border-[var(--border-subtle)]">
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                        {post.category} Note
                      </span>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-200 line-clamp-4">
                        {post.caption}
                      </p>
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>{post.category}</span>
                      <span>{post.timestamp}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-sm font-semibold text-[var(--text-primary)] line-clamp-2">
                      {post.title || post.caption}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5">
                  <Link
                    to={`/profile/${creator.username}`}
                    className="flex items-center gap-2 min-w-0"
                  >
                    <MediaImage
                      src={creator.avatar}
                      alt={creator.displayName}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span className="truncate text-xs font-medium text-zinc-300">
                      {creator.displayName}
                    </span>
                  </Link>
                  <span className="text-[11px] text-zinc-500">
                    {formatCompactNumber(post.likesCount)} likes
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
