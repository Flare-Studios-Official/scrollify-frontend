import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Hash,
  Search as SearchIcon,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { TRENDING_TOPICS } from '../data/mockData';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';
import { PostCard } from '../components/PostCard';

type SearchFilter = 'all' | 'creators' | 'videos' | 'posts' | 'topics';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const {
    posts,
    creators,
    communities,
    recentSearches,
    addSearchHistory,
    removeSearchHistory,
    clearSearchHistory,
    isFollowing,
    toggleFollow,
    currentUserId,
  } = useScrollify();

  const [query, setQuery] = useState(initialQ);
  const [filter, setFilter] = useState<SearchFilter>('all');
  const [semanticPreview, setSemanticPreview] = useState(false);

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    setQuery(paramQ);
  }, [searchParams]);

  const trimmed = query.trim().toLowerCase();

  const applySearch = (term: string) => {
    setQuery(term);
    if (term.trim()) {
      addSearchHistory(term.trim());
      setSearchParams({ q: term.trim() });
    } else {
      setSearchParams({});
    }
  };

  const matchedCreators = useMemo(() => {
    if (!trimmed) return creators.slice(0, 4);
    return creators.filter(
      (c) =>
        c.displayName.toLowerCase().includes(trimmed) ||
        c.username.toLowerCase().includes(trimmed) ||
        c.bio.toLowerCase().includes(trimmed) ||
        c.primaryCategory.toLowerCase().includes(trimmed)
    );
  }, [creators, trimmed]);

  const matchedVideos = useMemo(() => {
    const vids = posts.filter((p) => p.type === 'video');
    if (!trimmed) return vids;
    return vids.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(trimmed) ||
        p.caption.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        p.hashtags.some((h) => h.toLowerCase().includes(trimmed))
    );
  }, [posts, trimmed]);

  const matchedPosts = useMemo(() => {
    const nonVideos = posts.filter((p) => p.type !== 'video');
    if (!trimmed) return nonVideos;
    return nonVideos.filter(
      (p) =>
        p.caption.toLowerCase().includes(trimmed) ||
        p.category.toLowerCase().includes(trimmed) ||
        p.hashtags.some((h) => h.toLowerCase().includes(trimmed))
    );
  }, [posts, trimmed]);

  const matchedTopics = useMemo(() => {
    if (!trimmed) return TRENDING_TOPICS;
    return TRENDING_TOPICS.filter(
      (t) =>
        t.tag.toLowerCase().includes(trimmed) ||
        t.category.toLowerCase().includes(trimmed)
    );
  }, [trimmed]);

  const suggestedQueries = [
    'Arm workstations',
    'Blender lighting',
    'Tokyo rain synth',
    'Orbital mechanics',
    'VCT tactical breakdown',
  ];

  return (
    <div className="mx-auto max-w-[1100px] px-3 sm:px-6 py-5 space-y-6">
      <div className="space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applySearch(query);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 top-3.5 h-5 w-5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                semanticPreview
                  ? 'Try natural language: "quiet workstation thermal comparison under load"'
                  : 'Search creators, videos, posts, hashtags, topics...'
              }
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-12 pr-10 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => applySearch('')}
                className="absolute right-3 top-3 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="pressable rounded-2xl bg-[var(--btn-solid-bg)] px-6 py-3 text-xs font-bold text-[var(--btn-solid-text)] cursor-pointer shrink-0"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setSemanticPreview((s) => !s)}
            className={`pressable inline-flex items-center justify-center gap-1.5 rounded-2xl border px-4 py-3 text-xs font-semibold cursor-pointer shrink-0 ${
              semanticPreview
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft-violet)] text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            AI Semantic (Planned)
          </button>
        </form>

        {semanticPreview && (
          <div className="rounded-xl border border-[var(--accent-primary)]/30 bg-[var(--accent-soft-violet)] px-4 py-2.5 text-xs text-[var(--text-primary)] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>AI Semantic Search Preview:</strong> Natural-language intent matching will run in a future backend release. Current search filters the local dataset by keywords.
            </span>
            <Link to="/ai" className="font-semibold underline text-[var(--accent-primary)]">
              See AI Architecture
            </Link>
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'all', label: 'All Results' },
              { id: 'creators', label: `Creators (${matchedCreators.length})` },
              { id: 'videos', label: `Videos (${matchedVideos.length})` },
              { id: 'posts', label: `Posts (${matchedPosts.length})` },
              { id: 'topics', label: `Topics (${matchedTopics.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`pressable shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                filter === tab.id
                  ? 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {!trimmed && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="theme-surface rounded-2xl border p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]">
                <Clock className="h-4 w-4 text-[var(--text-muted)]" />
                Recent Searches
              </h2>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>
            {recentSearches.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No recent searches yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--text-primary)]"
                  >
                    <button
                      type="button"
                      onClick={() => applySearch(item)}
                      className="hover:underline cursor-pointer"
                    >
                      {item}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSearchHistory(item)}
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label={`Remove ${item}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="theme-surface rounded-2xl border p-4">
            <h2 className="font-display text-sm font-bold flex items-center gap-2 mb-3 text-[var(--text-primary)]">
              <TrendingUp className="h-4 w-4 text-[var(--accent-pink)]" />
              Suggested & Trending Queries
            </h2>
            <div className="flex flex-wrap gap-2">
              {suggestedQueries.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => applySearch(q)}
                  className="pressable rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {(filter === 'all' || filter === 'creators') && matchedCreators.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <Users className="h-4 w-4 text-[var(--accent-blue)]" />
              Creators
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchedCreators.map((c) => {
                const following = isFollowing(c.id);
                return (
                  <div
                    key={c.id}
                    className="theme-surface flex items-center justify-between gap-3 rounded-2xl border p-3.5"
                  >
                    <Link to={`/profile/${c.username}`} className="flex items-center gap-3 min-w-0">
                      <MediaImage
                        src={c.avatar}
                        alt={c.displayName}
                        className="h-11 w-11 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                            {c.displayName}
                          </p>
                          {c.verified && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />
                          )}
                        </div>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          @{c.username} ·{' '}
                          <span className="font-mono-num">
                            {formatCompactNumber(c.followersCount)}
                          </span>{' '}
                          followers
                        </p>
                      </div>
                    </Link>
                    {c.id !== currentUserId && (
                      <button
                        type="button"
                        onClick={() => toggleFollow(c.id)}
                        className={`pressable shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                          following
                            ? 'border border-[var(--border-strong)] text-[var(--text-secondary)]'
                            : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                        }`}
                      >
                        {following ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {(filter === 'all' || filter === 'videos') && matchedVideos.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matchedVideos.map((v) => (
                <PostCard key={v.id} post={v} compact />
              ))}
            </div>
          </section>
        )}

        {(filter === 'all' || filter === 'posts') && matchedPosts.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Posts & Visuals
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {matchedPosts.map((p) => (
                <PostCard key={p.id} post={p} compact />
              ))}
            </div>
          </section>
        )}

        {(filter === 'all' || filter === 'topics') && (
          <section className="space-y-3">
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <Hash className="h-4 w-4 text-[var(--accent-primary)]" />
              Topics & Communities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchedTopics.map((t) => (
                <button
                  key={t.tag}
                  type="button"
                  onClick={() => applySearch(t.tag)}
                  className="theme-surface pressable flex items-center justify-between rounded-xl border p-3.5 text-left hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{t.tag}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {t.category} · {t.posts}
                    </p>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-emerald-500">
                    {t.growth}
                  </span>
                </button>
              ))}
              {communities
                .filter((c) => !trimmed || c.name.toLowerCase().includes(trimmed))
                .slice(0, 3)
                .map((comm) => (
                  <Link
                    key={comm.id}
                    to={`/communities/${comm.id}`}
                    className="theme-surface pressable flex items-center justify-between rounded-xl border p-3.5 hover:border-[var(--border-strong)]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {comm.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Community · {formatCompactNumber(comm.membersCount)} members
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[var(--accent-primary)]">
                      Open →
                    </span>
                  </Link>
                ))}
            </div>
          </section>
        )}

        {matchedCreators.length === 0 &&
          matchedVideos.length === 0 &&
          matchedPosts.length === 0 &&
          matchedTopics.length === 0 && (
            <div className="theme-surface rounded-2xl border p-12 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No results found for "{query}"
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Try searching for Maya, Blender, Tokyo, Space, or clear filters.
              </p>
            </div>
          )}
      </div>
    </div>
  );
}
