import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Plus, Send, Shield, Users } from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';
import { PostCard } from '../components/PostCard';

export function CommunitiesPage() {
  const { communityId } = useParams();
  const {
    communities,
    joinedCommunityIds,
    toggleJoinCommunity,
    posts,
    addPost,
    currentUser,
  } = useScrollify();

  const [newCommunityPost, setNewCommunityPost] = useState('');

  const selectedCommunity = useMemo(
    () => (communityId ? communities.find((c) => c.id === communityId) : undefined),
    [communities, communityId]
  );

  if (selectedCommunity) {
    const isJoined = joinedCommunityIds.includes(selectedCommunity.id);
    const communityPosts = posts.filter(
      (p) => p.communityId === selectedCommunity.id || p.category === selectedCommunity.category
    );

    const handleQuickPost = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCommunityPost.trim()) return;
      addPost({
        creatorId: currentUser.id,
        type: 'text',
        caption: newCommunityPost.trim(),
        category: selectedCommunity.category,
        hashtags: [`#${selectedCommunity.slug.replace(/-/g, '')}`],
        communityId: selectedCommunity.id,
        visibility: 'public',
      });
      setNewCommunityPost('');
    };

    return (
      <div className="mx-auto max-w-[1100px] px-3 sm:px-6 py-4 sm:py-6 space-y-6">
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Communities
        </Link>

        <div className="theme-surface overflow-hidden rounded-2xl border">
          <div className="relative h-40 sm:h-52 bg-black">
            <MediaImage
              src={selectedCommunity.bannerUrl}
              alt={selectedCommunity.name}
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                  {selectedCommunity.category}
                </span>
                <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
                  {selectedCommunity.name}
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-zinc-200 max-w-2xl">
                  {selectedCommunity.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleJoinCommunity(selectedCommunity.id)}
                className={`pressable inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer ${
                  isJoined
                    ? 'border border-white/25 bg-black/60 text-white backdrop-blur-sm'
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                {isJoined ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Joined
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Join Community
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 px-5 py-3 text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
            <span>
              <strong className="font-mono-num text-[var(--text-primary)]">
                {formatCompactNumber(selectedCommunity.membersCount + (isJoined ? 1 : 0))}
              </strong>{' '}
              members
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <strong className="font-mono-num text-[var(--text-primary)]">
                {formatCompactNumber(selectedCommunity.onlineCount)}
              </strong>{' '}
              active now
            </span>
            <span>
              <strong className="font-mono-num text-[var(--text-primary)]">
                {formatCompactNumber(selectedCommunity.postsCount)}
              </strong>{' '}
              posts
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <form
              onSubmit={handleQuickPost}
              className="theme-surface flex gap-2.5 rounded-2xl border p-3.5"
            >
              <MediaImage
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="h-9 w-9 rounded-full object-cover shrink-0"
              />
              <input
                type="text"
                value={newCommunityPost}
                onChange={(e) => setNewCommunityPost(e.target.value)}
                placeholder={`Post in ${selectedCommunity.name}...`}
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newCommunityPost.trim()}
                className="pressable inline-flex items-center gap-1.5 rounded-xl scrollify-gradient px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Post
              </button>
            </form>

            {communityPosts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="theme-surface rounded-2xl border p-4 space-y-3">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Community Rules
              </h2>
              <ol className="space-y-2.5 text-xs text-[var(--text-secondary)] list-decimal list-inside">
                {selectedCommunity.rules.map((rule, i) => (
                  <li key={i} className="leading-relaxed">
                    {rule}
                  </li>
                ))}
              </ol>
            </div>

            <div className="theme-surface rounded-2xl border p-4 space-y-3">
              <h2 className="font-display text-sm font-bold flex items-center gap-2 text-[var(--text-primary)]">
                <Shield className="h-4 w-4 text-emerald-500" />
                Moderation Info
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedCommunity.moderationNote}
              </p>
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <p className="text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
                  Moderators
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCommunity.moderators.map((m) => (
                    <Link
                      key={m}
                      to={`/profile/${m}`}
                      className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-blue)] hover:underline"
                    >
                      @{m}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-5 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
          <Users className="h-6 w-6 text-[var(--accent-primary)]" />
          Communities
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
          Topic-driven spaces with dedicated feeds, community rules, and creator moderators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {communities.map((comm) => {
          const joined = joinedCommunityIds.includes(comm.id);
          return (
            <div
              key={comm.id}
              className="theme-surface rounded-2xl border overflow-hidden flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors"
            >
              <div>
                <Link to={`/communities/${comm.id}`} className="relative block h-36 bg-black">
                  <MediaImage
                    src={comm.bannerUrl}
                    alt={comm.name}
                    className="h-full w-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    {comm.category}
                  </span>
                </Link>
                <div className="p-4">
                  <Link
                    to={`/communities/${comm.id}`}
                    className="font-display text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {comm.name}
                  </Link>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                    {comm.description}
                  </p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-[var(--text-muted)]">
                    <span className="font-mono-num">
                      {formatCompactNumber(comm.membersCount + (joined ? 1 : 0))} members
                    </span>
                    <span className="font-mono-num inline-flex items-center gap-1 text-emerald-500 font-semibold">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {formatCompactNumber(comm.onlineCount)} online
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-4 py-3">
                <Link
                  to={`/communities/${comm.id}`}
                  className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Open Feed →
                </Link>
                <button
                  type="button"
                  onClick={() => toggleJoinCommunity(comm.id)}
                  className={`pressable rounded-xl px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                    joined
                      ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                  }`}
                >
                  {joined ? 'Joined' : 'Join'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
