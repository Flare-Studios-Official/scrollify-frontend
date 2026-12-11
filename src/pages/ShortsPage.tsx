import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Send,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { ShortItem } from '../types/scrollify';
import { formatCompactNumber, formatDuration } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

interface ReelSlideProps {
  short: ShortItem;
  index: number;
  isActive: boolean;
  shouldPreload: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenComments: (shortId: string) => void;
  registerNode: (index: number, el: HTMLElement | null) => void;
}

function ReelSlide({
  short,
  index,
  isActive,
  shouldPreload,
  isMuted,
  onToggleMute,
  onOpenComments,
  registerNode,
}: ReelSlideProps) {
  const {
    getCreator,
    isFollowing,
    toggleFollow,
    likedShortIds,
    toggleLikeShort,
    savedShortIds,
    toggleSaveShort,
    currentUserId,
    playSound,
    showToast,
  } = useScrollify();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const [pausedByUser, setPausedByUser] = useState(false);
  const [pageHidden, setPageHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [clearScreen, setClearScreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [doubleTapKey, setDoubleTapKey] = useState(0);
  const [heartPopKey, setHeartPopKey] = useState(0);

  const creator = getCreator(short.creatorId);
  const isLiked = likedShortIds.includes(short.id);
  const isSaved = savedShortIds.includes(short.id);
  const following = creator ? isFollowing(creator.id) : false;

  const shouldPlay = isActive && !pausedByUser && !pageHidden;

  // Pause automatically when browser tab/page becomes hidden
  useEffect(() => {
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Reset user-pause when leaving slide
  useEffect(() => {
    if (!isActive) {
      setPausedByUser(false);
    }
  }, [isActive]);

  // Synchronize real <video> element playback with active viewport state
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || videoFailed) return;

    vid.muted = isMuted;
    if (shouldPlay) {
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If browser blocks unmuted autoplay, fallback to muted playback cleanly
          if (!vid.muted) {
            vid.muted = true;
            vid.play().catch(() => {});
          }
        });
      }
    } else {
      vid.pause();
    }
  }, [shouldPlay, isMuted, videoFailed]);

  // Fallback timer if external MP4 stream is offline/blocked so progress still runs smoothly
  useEffect(() => {
    if (!shouldPlay) return;
    if (short.videoUrl && !videoFailed && videoRef.current && videoRef.current.readyState >= 2) {
      return;
    }
    const timer = setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.5 >= short.durationSeconds ? 0 : prev + 0.5;
        setProgress((next / Math.max(1, short.durationSeconds)) * 100);
        return next;
      });
    }, 500);
    return () => clearInterval(timer);
  }, [shouldPlay, short.videoUrl, short.durationSeconds, videoFailed]);

  const handleStageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      if (!isLiked) {
        toggleLikeShort(short.id);
      }
      playSound('doubleTapHeart');
      setHeartPopKey((k) => k + 1);
      setDoubleTapKey((k) => k + 1);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
    setPausedByUser((p) => {
      playSound(p ? 'play' : 'pause');
      return !p;
    });
  };

  return (
    <section
      ref={(el) => registerNode(index, el)}
      data-reel-index={index}
      data-reel-id={short.id}
      data-reel-active={isActive ? 'true' : 'false'}
      data-reel-playing={shouldPlay ? 'true' : 'false'}
      data-reel-preload={shouldPreload ? 'auto' : 'metadata'}
      className="snap-start snap-always relative flex h-full w-full shrink-0 items-center justify-center p-1.5 sm:p-2 md:py-4"
    >
      <div className="relative h-full w-full md:w-auto md:aspect-[9/16] md:max-h-[860px] overflow-hidden rounded-[22px] sm:rounded-[26px] md:rounded-[28px] border border-white/15 bg-black shadow-2xl select-none">
        {/* Video / Poster Surface */}
        <div onClick={handleStageTap} className="relative h-full w-full cursor-pointer">
          {short.videoUrl && !videoFailed ? (
            <video
              ref={videoRef}
              src={short.videoUrl}
              poster={short.thumbnailUrl}
              playsInline
              loop
              muted={isMuted}
              preload={shouldPreload ? 'auto' : 'metadata'}
              onError={() => setVideoFailed(true)}
              onLoadedData={() => setVideoReady(true)}
              onCanPlay={() => setVideoReady(true)}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration > 0) {
                  setElapsedSec(v.currentTime);
                  setProgress((v.currentTime / v.duration) * 100);
                }
              }}
              className="h-full w-full object-cover"
            />
          ) : null}

          {(!short.videoUrl || videoFailed || !videoReady) && (
            <MediaImage
              src={short.thumbnailUrl}
              alt={short.title}
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
                shouldPlay ? 'scale-[1.03]' : 'scale-100 brightness-75'
              }`}
            />
          )}

          {/* Cinematic Edge Scrim */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/45" />

          {/* Top Bar Overlay */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-full liquid-glass px-2.5 py-1 text-[10.5px] font-semibold text-white bg-black/50 border-white/15">
                Reels
              </span>
              <span className="font-mono-num rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] text-zinc-200 backdrop-blur-sm">
                {formatDuration(elapsedSec)} / {short.durationLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setClearScreen((c) => !c);
                }}
                className="pressable flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md ring-1 ring-white/15 hover:bg-black/75 cursor-pointer"
                aria-label={clearScreen ? 'Show Reel controls' : 'Clear screen mode'}
                title={clearScreen ? 'Show controls' : 'Clear screen'}
              >
                {clearScreen ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playSound(isMuted ? 'unmute' : 'mute');
                  onToggleMute();
                }}
                className="pressable flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md ring-1 ring-white/15 hover:bg-black/75 cursor-pointer"
                aria-label={isMuted ? 'Unmute Reel' : 'Mute Reel'}
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Paused Center Icon */}
          {!shouldPlay && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="animate-modal-in flex h-16 w-16 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-md">
                <Play className="h-7 w-7 fill-white ml-0.5" />
              </div>
            </div>
          )}

          {/* Double-Tap Heart Burst */}
          {doubleTapKey > 0 && (
            <div
              key={doubleTapKey}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <Heart className="h-24 w-24 fill-pink-500 text-pink-500 drop-shadow-2xl animate-double-tap-heart" />
            </div>
          )}

          {/* Bottom Creator Info & Caption */}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute bottom-5 left-3.5 right-16 space-y-2.5 transition-opacity duration-200 ${
              clearScreen ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            {creator && (
              <div className="flex items-center gap-2.5">
                <Link to={`/profile/${creator.username}`} className="shrink-0 pressable">
                  <MediaImage
                    src={creator.avatar}
                    alt={creator.displayName}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-white/30"
                  />
                </Link>
                <Link
                  to={`/profile/${creator.username}`}
                  className="flex items-center gap-1 min-w-0 text-sm font-semibold text-white hover:underline"
                >
                  <span className="truncate">@{creator.username}</span>
                  {creator.verified && <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />}
                </Link>
                {creator.id !== currentUserId && (
                  <button
                    type="button"
                    onClick={() => toggleFollow(creator.id)}
                    className={`pressable ml-1 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                      following
                        ? 'bg-white/20 text-white backdrop-blur-sm'
                        : 'bg-white text-black'
                    }`}
                  >
                    {following ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            )}

            <div>
              <h2 className="font-display text-sm font-bold text-white leading-snug">
                {short.title}
              </h2>
              <p className="mt-1 text-xs text-zinc-200 line-clamp-2">{short.caption}</p>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-zinc-200">
              <Music2 className="h-3.5 w-3.5 text-pink-400 shrink-0" />
              <span className="truncate">{short.audioTitle}</span>
            </div>
          </div>

          {/* Right Vertical Action Rail (Liquid Glass Buttons) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute bottom-6 right-2.5 flex flex-col items-center gap-3.5 transition-opacity duration-200 ${
              clearScreen ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                if (!isLiked) setHeartPopKey((k) => k + 1);
                toggleLikeShort(short.id);
              }}
              aria-label="Like Reel"
              className="pressable flex flex-col items-center gap-1 text-white cursor-pointer"
            >
              <span
                key={heartPopKey}
                className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md ring-1 transition-colors ${
                  isLiked
                    ? 'bg-pink-500/30 ring-pink-400/60 text-pink-400'
                    : 'bg-black/45 ring-white/20 text-white hover:bg-black/65'
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${isLiked ? 'fill-pink-500 text-pink-500 animate-heart-pop' : ''}`}
                />
              </span>
              <span className="font-mono-num text-[11px] font-semibold drop-shadow">
                {formatCompactNumber(short.likesCount + (isLiked ? 1 : 0))}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenComments(short.id)}
              aria-label="Comments"
              className="pressable flex flex-col items-center gap-1 text-white cursor-pointer"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 backdrop-blur-md ring-1 ring-white/20 hover:bg-black/65">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="font-mono-num text-[11px] font-semibold drop-shadow">
                {formatCompactNumber(short.commentsCount)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleSaveShort(short.id)}
              aria-label="Save Reel"
              className="pressable flex flex-col items-center gap-1 text-white cursor-pointer"
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md ring-1 transition-colors ${
                  isSaved
                    ? 'bg-violet-500/35 ring-violet-400/60 text-violet-300'
                    : 'bg-black/45 ring-white/20 text-white hover:bg-black/65'
                }`}
              >
                <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-violet-400 text-violet-400' : ''}`} />
              </span>
              <span className="text-[11px] font-semibold drop-shadow">
                {isSaved ? 'Saved' : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => showToast('Reel link copied to clipboard', 'info')}
              aria-label="Share Reel"
              className="pressable flex flex-col items-center gap-1 text-white cursor-pointer"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/45 backdrop-blur-md ring-1 ring-white/20 hover:bg-black/65">
                <Share2 className="h-5 w-5" />
              </span>
              <span className="font-mono-num text-[11px] font-semibold drop-shadow">
                {formatCompactNumber(short.sharesCount)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPausedByUser((p) => !p)}
              aria-label={shouldPlay ? 'Pause Reel' : 'Play Reel'}
              className="pressable hidden md:flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-black/65 cursor-pointer"
            >
              {shouldPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
            </button>
          </div>
        </div>

        {/* Bottom Interactive Progress Bar */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            const vid = videoRef.current;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            const targetSec = ratio * (vid?.duration || short.durationSeconds);
            if (vid && !videoFailed && vid.readyState >= 1) {
              vid.currentTime = targetSec;
            }
            setElapsedSec(targetSec);
            setProgress(ratio * 100);
          }}
          className="group/bar absolute bottom-0 inset-x-0 h-3 flex items-end cursor-pointer"
          title="Seek Reel"
        >
          <div className="w-full h-1 group-hover/bar:h-1.5 bg-white/20 transition-all">
            <div
              className="h-full scrollify-gradient transition-[width] duration-150 ease-linear"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ShortsPage() {
  const { shorts, playSound, showToast } = useScrollify();
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id');
  const initialIdx = Math.max(
    0,
    shorts.findIndex((s) => s.id === initialId)
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [isMuted, setIsMuted] = useState(true);
  const [commentsShortId, setCommentsShortId] = useState<string | null>(null);
  const [shortComments, setShortComments] = useState<Record<string, string[]>>({
    'short-1': ['That dispersion node setup is clean!', 'Trying this in Blender 4.3 tonight.'],
    'short-3': ['That elevation crosshair tip instantly won me two duels.'],
  });
  const [newComment, setNewComment] = useState('');

  const registerNode = useCallback((index: number, el: HTMLElement | null) => {
    slideRefs.current[index] = el;
  }, []);

  // Scroll to initial requested Reel on mount if ?id=... provided
  useEffect(() => {
    if (initialIdx > 0 && slideRefs.current[initialIdx]) {
      slideRefs.current[initialIdx]?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    }
  }, [initialIdx]);

  // IntersectionObserver detects which Reel occupies the viewport
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number(entry.target.getAttribute('data-reel-index'));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { root, threshold: [0.6, 0.85] }
    );

    slideRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [shorts.length]);

  // Keyboard accessibility support (natural scroll/swipe remains primary)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        const next = Math.min(shorts.length - 1, activeIndex + 1);
        slideRefs.current[next]?.scrollIntoView({ behavior: 'smooth' });
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        const prev = Math.max(0, activeIndex - 1);
        slideRefs.current[prev]?.scrollIntoView({ behavior: 'smooth' });
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, shorts.length]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentsShortId || !newComment.trim()) return;
    setShortComments((prev) => ({
      ...prev,
      [commentsShortId]: [newComment.trim(), ...(prev[commentsShortId] || [])],
    }));
    setNewComment('');
    playSound('send');
    showToast('Comment added (local)', 'success');
  };

  const activeReel = shorts[activeIndex];

  return (
    <div className="relative h-[calc(100dvh-4.15rem-env(safe-area-inset-bottom))] md:h-screen w-full bg-[var(--bg-base)] overflow-hidden transition-colors duration-200">
      {/* Subtle Ambient Aura on Desktop/Tablet matching active Reel */}
      {activeReel?.thumbnailUrl && (
        <img
          src={activeReel.thumbnailUrl}
          alt=""
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-0 h-full w-full object-cover scale-125 blur-3xl opacity-20 dark:opacity-25 transition-opacity duration-500"
        />
      )}

      {/* Continuous Natural Vertical Scroll Container with CSS Snap */}
      <div
        ref={containerRef}
        aria-label="Reels vertical feed"
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar scroll-smooth overscroll-y-contain"
      >
        {shorts.map((short, idx) => (
          <ReelSlide
            key={short.id}
            short={short}
            index={idx}
            isActive={idx === activeIndex}
            shouldPreload={idx === activeIndex || idx === activeIndex + 1}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted((m) => !m)}
            onOpenComments={(id) => setCommentsShortId(id)}
            registerNode={registerNode}
          />
        ))}
      </div>

      {/* Subtle Scroll Progress Indicator + Quick Step Controls on Desktop/Tablet */}
      <div className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 flex-col items-center gap-3 z-20">
        <button
          type="button"
          onClick={() => {
            const prev = Math.max(0, activeIndex - 1);
            slideRefs.current[prev]?.scrollIntoView({ behavior: 'smooth' });
          }}
          disabled={activeIndex === 0}
          aria-label="Previous Reel"
          className="pressable flex h-9 w-9 items-center justify-center rounded-full liquid-glass text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" />
        </button>

        <div className="pointer-events-none flex flex-col items-center gap-1.5">
          {shorts.map((s, idx) => (
            <span
              key={s.id}
              className={`rounded-full transition-all duration-200 ${
                idx === activeIndex
                  ? 'h-5 w-1.5 bg-[var(--accent-primary)]'
                  : 'h-1.5 w-1.5 bg-[var(--border-strong)]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            const next = Math.min(shorts.length - 1, activeIndex + 1);
            slideRefs.current[next]?.scrollIntoView({ behavior: 'smooth' });
          }}
          disabled={activeIndex >= shorts.length - 1}
          aria-label="Next Reel"
          className="pressable flex h-9 w-9 items-center justify-center rounded-full liquid-glass text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>

      {/* Reel Comments Drawer */}
      {commentsShortId && (
        <div
          onClick={() => setCommentsShortId(null)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer-up flex h-[65vh] sm:h-[520px] w-full max-w-md flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl liquid-glass-strong"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                Reel Comments ({(shortComments[commentsShortId] || []).length})
              </span>
              <button
                type="button"
                onClick={() => setCommentsShortId(null)}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {(shortComments[commentsShortId] || []).length === 0 ? (
                <p className="py-10 text-center text-xs text-[var(--text-muted)]">
                  Be the first to comment on this Reel.
                </p>
              ) : (
                (shortComments[commentsShortId] || []).map((c, idx) => (
                  <div
                    key={idx}
                    className="animate-bubble-in rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                  >
                    {c}
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={handleAddComment}
              className="flex gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
            >
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newComment.trim()}
                className="pressable rounded-xl scrollify-gradient px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
