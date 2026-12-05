import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  Flag,
  FolderPlus,
  Heart,
  Link2,
  MessageCircle,
  MoreHorizontal,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { FeedPost } from '../types/scrollify';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from './MediaImage';

interface PostCardProps {
  post: FeedPost;
  compact?: boolean;
}

export function PostCard({ post, compact = false }: PostCardProps) {
  const navigate = useNavigate();
  const {
    getCreator,
    currentUserId,
    isFollowing,
    toggleFollow,
    likedPostIds,
    toggleLikePost,
    savedPostIds,
    toggleSavePost,
    collections,
    togglePostInCollection,
    setActiveCommentsPostId,
    showToast,
    blockUser,
    deletePost,
    settings,
  } = useScrollify();

  const creator = getCreator(post.creatorId);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);

  if (!creator || settings.blockedUserIds.includes(creator.id)) {
    return null;
  }

  const isLiked = likedPostIds.includes(post.id);
  const isSaved = savedPostIds.includes(post.id);
  const following = isFollowing(creator.id);
  const isSelf = creator.id === currentUserId;

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${import.meta.env.BASE_URL}${
      post.type === 'video' ? `watch/${post.id}` : `profile/${creator.username}`
    }`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    showToast('Share link copied to clipboard', 'info');
  };

  return (
    <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors hover:border-[var(--border-strong)]">
      {post.isRecommended && post.recommendationReason && settings.contentPreferences.recommendationTransparency && (
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2 text-[11px] text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            <span>{post.recommendationReason}</span>
          </span>
          <Link
            to="/ai"
            className="text-zinc-500 hover:text-violet-400 transition-colors"
          >
            Why this?
          </Link>
        </div>
      )}

      <div className={compact ? 'p-3.5' : 'p-4 sm:p-5'}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={`/profile/${creator.username}`} className="shrink-0">
              <MediaImage
                src={creator.avatar}
                alt={creator.displayName}
                className="h-10 w-10 rounded-full object-cover ring-1 ring-white/10"
              />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  to={`/profile/${creator.username}`}
                  className="font-semibold text-sm text-[var(--text-primary)] hover:underline truncate"
                >
                  {creator.displayName}
                </Link>
                {creator.verified && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                )}
                <span className="text-xs text-zinc-500 truncate">@{creator.username}</span>
                <span className="text-xs text-zinc-600">·</span>
                <span className="text-xs text-zinc-500">{post.timestamp}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-medium text-zinc-400">
                  {post.category}
                </span>
                {post.aiSafetyStatus === 'Verified Safe' && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400/90">
                    <ShieldCheck className="h-3 w-3" />
                    Safety AI Checked
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            {!isSelf && (
              <button
                type="button"
                onClick={() => toggleFollow(creator.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  following
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-zinc-300 hover:text-white'
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                {following ? (
                  <>
                    <UserMinus className="h-3 w-3" />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus className="h-3 w-3" />
                    Follow
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              aria-label="More options"
              onClick={() => {
                setMenuOpen((o) => !o);
                setCollectionMenuOpen(false);
              }}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                onMouseLeave={() => setMenuOpen(false)}
                className="absolute right-0 top-9 z-30 w-52 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    handleShare();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-white/5 cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5 text-zinc-400" />
                  Copy post link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCollectionMenuOpen(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-white/5 cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-zinc-400" />
                  Add to collection
                </button>
                {isSelf ? (
                  <button
                    type="button"
                    onClick={() => {
                      deletePost(post.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete post
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        blockUser(creator.id);
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
                    >
                      <UserMinus className="h-3.5 w-3.5 text-zinc-400" />
                      Block @{creator.username}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Report submitted to simulated Safety AI queue', 'info');
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Report content
                    </button>
                  </>
                )}
              </div>
            )}

            {collectionMenuOpen && (
              <div
                onMouseLeave={() => setCollectionMenuOpen(false)}
                className="absolute right-0 top-9 z-30 w-60 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 shadow-2xl"
              >
                <p className="px-2 py-1 text-[11px] font-medium text-zinc-400">
                  Save to collection
                </p>
                <div className="mt-1 space-y-1">
                  {collections.map((col) => {
                    const inside = col.postIds.includes(post.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => togglePostInCollection(col.id, post.id)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] hover:bg-white/5 cursor-pointer"
                      >
                        <span className="truncate">{col.name}</span>
                        <span className={`text-[11px] ${inside ? 'text-violet-400 font-medium' : 'text-zinc-500'}`}>
                          {inside ? 'Saved' : '+ Add'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {post.title && (
            <h3
              onClick={() => post.type === 'video' && navigate(`/watch/${post.id}`)}
              className={`font-display text-base sm:text-[17px] font-semibold leading-snug text-[var(--text-primary)] ${
                post.type === 'video' ? 'cursor-pointer hover:text-violet-300 transition-colors' : ''
              }`}
            >
              {post.title}
            </h3>
          )}
          <p className="text-sm leading-relaxed text-zinc-300">{post.caption}</p>
          {post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {post.hashtags.map((tag) => (
                <Link
                  key={tag}
                  to={`/search?q=${encodeURIComponent(tag)}`}
                  className="text-xs font-medium text-sky-400/90 hover:text-sky-300 transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {post.mediaUrl && (
          <div
            onClick={() => {
              if (post.type === 'video') navigate(`/watch/${post.id}`);
            }}
            className={`relative mt-3.5 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-black ${
              post.type === 'video' ? 'cursor-pointer group' : ''
            }`}
          >
            <MediaImage
              src={post.mediaUrl}
              alt={post.title || post.caption}
              className={`w-full object-cover transition-transform duration-300 ${
                post.type === 'video' ? 'aspect-video group-hover:scale-[1.015]' : 'max-h-[460px]'
              }`}
            />
            {post.type === 'video' && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/25 backdrop-blur-sm transition-transform group-hover:scale-105">
                    <Play className="h-6 w-6 fill-white ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-white">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 backdrop-blur-sm">
                    <Eye className="h-3.5 w-3.5 text-zinc-300" />
                    {formatCompactNumber(post.viewsCount)} views
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-black/70 px-2 py-1 text-[11px] text-zinc-200 backdrop-blur-sm">
                      {post.maxResolution || '1080p'}
                    </span>
                    {post.durationLabel && (
                      <span className="rounded-md bg-black/80 px-2 py-1 font-mono text-[11px] backdrop-blur-sm">
                        {post.durationLabel}
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => toggleLikePost(post.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isLiked
                  ? 'bg-pink-500/15 text-pink-400'
                  : 'text-zinc-400 hover:bg-[var(--bg-elevated)] hover:text-zinc-200'
              }`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
              <span>{formatCompactNumber(post.likesCount)}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCommentsPostId(post.id)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:bg-[var(--bg-elevated)] hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{formatCompactNumber(post.commentsCount)}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:bg-[var(--bg-elevated)] hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>{formatCompactNumber(post.sharesCount)}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {post.type === 'video' && (
              <Link
                to={`/watch/${post.id}`}
                className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-violet-500/40 hover:text-white transition-colors"
              >
                Watch & AI Notes
              </Link>
            )}
            <button
              type="button"
              onClick={() => toggleSavePost(post.id)}
              aria-label={isSaved ? 'Unsave post' : 'Save post'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-violet-500/15 text-violet-300'
                  : 'text-zinc-400 hover:bg-[var(--bg-elevated)] hover:text-zinc-200'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-violet-400 text-violet-400' : ''}`} />
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
