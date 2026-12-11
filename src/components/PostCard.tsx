import { useRef, useState } from 'react';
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

const SPARKLE_OFFSETS = [
  { tx: '-16px', ty: '-18px' },
  { tx: '16px', ty: '-18px' },
  { tx: '-22px', ty: '2px' },
  { tx: '22px', ty: '2px' },
  { tx: '0px', ty: '-24px' },
];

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
  const [heartBurstKey, setHeartBurstKey] = useState(0);
  const [unlikeKey, setUnlikeKey] = useState(0);
  const [doubleTapKey, setDoubleTapKey] = useState(0);
  const lastTapRef = useRef<number>(0);

  if (!creator || settings.blockedUserIds.includes(creator.id)) {
    return null;
  }

  const isLiked = likedPostIds.includes(post.id);
  const isSaved = savedPostIds.includes(post.id);
  const following = isFollowing(creator.id);
  const isSelf = creator.id === currentUserId;

  const triggerLike = () => {
    if (!isLiked) {
      setHeartBurstKey((k) => k + 1);
    } else {
      setUnlikeKey((k) => k + 1);
    }
    toggleLikePost(post.id);
  };

  const handleMediaTap = () => {
    const now = Date.now();
    if (post.type === 'image' && now - lastTapRef.current < 280) {
      if (!isLiked) toggleLikePost(post.id);
      setHeartBurstKey((k) => k + 1);
      setDoubleTapKey((k) => k + 1);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    if (post.type === 'video') {
      navigate(`/watch/${post.id}`);
    }
  };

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
    <article className="theme-surface card-hover-lift rounded-2xl border transition-colors hover:border-[var(--border-strong)]">
      {post.isRecommended &&
        post.recommendationReason &&
        settings.contentPreferences.recommendationTransparency && (
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
              <span>{post.recommendationReason}</span>
            </span>
            <Link
              to="/ai"
              className="font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
            >
              Why this?
            </Link>
          </div>
        )}

      <div className={compact ? 'p-3.5' : 'p-4 sm:p-5'}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to={`/profile/${creator.username}`} className="shrink-0 pressable">
              <div className="rounded-full p-[1.5px] bg-gradient-to-tr from-pink-500 via-violet-500 to-sky-400">
                <MediaImage
                  src={creator.avatar}
                  alt={creator.displayName}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[var(--bg-surface)]"
                />
              </div>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  to={`/profile/${creator.username}`}
                  className="font-semibold text-[15px] text-[var(--text-primary)] hover:underline truncate"
                >
                  {creator.displayName}
                </Link>
                {creator.verified && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-blue)] shrink-0" />
                )}
                <span className="text-xs text-[var(--text-muted)] truncate">
                  @{creator.username}
                </span>
                <span className="text-xs text-[var(--text-muted)]">·</span>
                <span className="text-xs text-[var(--text-muted)]">{post.timestamp}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {post.category}
                </span>
                {post.aiSafetyStatus === 'Verified Safe' && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-emerald-500 font-medium">
                    <ShieldCheck className="h-3 w-3" />
                    Safety AI Checked
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 relative">
            {!isSelf && (
              <button
                type="button"
                onClick={() => toggleFollow(creator.id)}
                className={`pressable inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  following
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] hover:bg-[var(--btn-solid-hover)]'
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
              className="pressable rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div
                onMouseLeave={() => setMenuOpen(false)}
                className="animate-modal-in absolute right-0 top-9 z-30 w-52 rounded-xl liquid-glass-strong p-1.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    handleShare();
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <Link2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  Copy post link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCollectionMenuOpen(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  Add to collection
                </button>
                {isSelf ? (
                  <button
                    type="button"
                    onClick={() => {
                      deletePost(post.id);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-500 hover:bg-rose-500/10 cursor-pointer"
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
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                    >
                      <UserMinus className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      Block @{creator.username}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        showToast('Report submitted to simulated Safety AI queue', 'info');
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-amber-500 hover:bg-amber-500/10 cursor-pointer"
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
                className="animate-modal-in absolute right-0 top-9 z-30 w-60 rounded-xl liquid-glass-strong p-2"
              >
                <p className="px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)]">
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
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                      >
                        <span className="truncate">{col.name}</span>
                        <span
                          className={`text-[11px] ${
                            inside ? 'text-[var(--accent-primary)] font-semibold' : 'text-[var(--text-muted)]'
                          }`}
                        >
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

        {/* Title & Caption */}
        <div className="mt-3 space-y-1.5">
          {post.title && (
            <h3
              onClick={() => post.type === 'video' && navigate(`/watch/${post.id}`)}
              className={`font-display text-[16px] sm:text-[17px] font-semibold leading-snug text-[var(--text-primary)] ${
                post.type === 'video' ? 'cursor-pointer hover:text-[var(--accent-primary)] transition-colors' : ''
              }`}
            >
              {post.title}
            </h3>
          )}
          <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">{post.caption}</p>
          {post.hashtags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {post.hashtags.map((tag) => (
                <Link
                  key={tag}
                  to={`/search?q=${encodeURIComponent(tag)}`}
                  className="text-xs font-medium text-[var(--accent-blue)] hover:underline"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Media Preview */}
        {post.mediaUrl && (
          <div
            onClick={handleMediaTap}
            className={`relative mt-3.5 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black select-none ${
              post.type === 'video' ? 'cursor-pointer group' : 'cursor-pointer'
            }`}
          >
            <MediaImage
              src={post.mediaUrl}
              alt={post.title || post.caption}
              className={`w-full object-cover transition-transform duration-300 ${
                post.type === 'video' ? 'aspect-video group-hover:scale-[1.015]' : 'max-h-[460px]'
              }`}
            />

            {doubleTapKey > 0 && (
              <div
                key={doubleTapKey}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <Heart className="h-20 w-20 fill-pink-500 text-pink-500 drop-shadow-2xl animate-double-tap-heart" />
              </div>
            )}

            {post.type === 'video' && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full liquid-glass-strong bg-black/55 text-white ring-1 ring-white/30 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:bg-[var(--accent-primary)]/90 shadow-xl">
                    <Play className="h-6 w-6 fill-white ml-0.5 transition-transform duration-200 group-hover:scale-105" />
                  </div>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium text-white">
                  <span className="font-mono-num inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 backdrop-blur-sm">
                    <Eye className="h-3.5 w-3.5 text-zinc-300" />
                    {formatCompactNumber(post.viewsCount)} views
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-num rounded-md bg-black/70 px-2 py-1 text-[11px] text-zinc-200 backdrop-blur-sm">
                      {post.maxResolution || '1080p'}
                    </span>
                    {post.durationLabel && (
                      <span className="font-mono-num rounded-md bg-black/80 px-2 py-1 text-[11px] backdrop-blur-sm">
                        {post.durationLabel}
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Action Bar */}
        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={triggerLike}
              className={`pressable relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                isLiked
                  ? 'bg-[var(--accent-soft-pink)] text-[var(--accent-pink)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span
                key={`${heartBurstKey}-${unlikeKey}`}
                className="relative inline-flex items-center justify-center"
              >
                <Heart
                  className={`h-4 w-4 ${
                    isLiked
                      ? 'fill-[var(--accent-pink)] text-[var(--accent-pink)] animate-heart-pop'
                      : unlikeKey > 0
                      ? 'animate-heart-unlike'
                      : ''
                  }`}
                />
                {heartBurstKey > 0 &&
                  isLiked &&
                  SPARKLE_OFFSETS.map((off, idx) => (
                    <span
                      key={idx}
                      style={{ '--tx': off.tx, '--ty': off.ty } as React.CSSProperties}
                      className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-pink-400 animate-sparkle-particle"
                    />
                  ))}
              </span>
              <span className="font-mono-num">{formatCompactNumber(post.likesCount)}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCommentsPostId(post.id)}
              className="pressable inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="font-mono-num">{formatCompactNumber(post.commentsCount)}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="pressable inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span className="font-mono-num">{formatCompactNumber(post.sharesCount)}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {post.type === 'video' && (
              <Link
                to={`/watch/${post.id}`}
                className="pressable hidden sm:inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
              >
                Watch & AI Notes
              </Link>
            )}
            <button
              type="button"
              onClick={() => toggleSavePost(post.id)}
              aria-label={isSaved ? 'Unsave post' : 'Save post'}
              className={`pressable inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                isSaved
                  ? 'bg-[var(--accent-soft-violet)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Bookmark
                className={`h-4 w-4 transition-transform ${
                  isSaved ? 'fill-[var(--accent-primary)] text-[var(--accent-primary)] animate-heart-pop' : ''
                }`}
              />
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
