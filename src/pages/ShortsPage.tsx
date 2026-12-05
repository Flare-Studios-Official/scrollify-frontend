import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { formatCompactNumber, formatDuration } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

export function ShortsPage() {
  const {
    shorts,
    getCreator,
    isFollowing,
    toggleFollow,
    likedShortIds,
    toggleLikeShort,
    savedShortIds,
    toggleSaveShort,
    currentUserId,
    showToast,
  } = useScrollify();

  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id');
  const initialIdx = Math.max(
    0,
    shorts.findIndex((s) => s.id === initialId)
  );

  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [commentOpen, setCommentOpen] = useState(false);
  const [shortComments, setShortComments] = useState<Record<string, string[]>>({
    'short-1': ['That dispersion node setup is clean!', 'Trying this in Blender 4.3 tonight.'],
    'short-3': ['That elevation crosshair tip instantly won me two duels.'],
  });
  const [newShortComment, setNewShortComment] = useState('');

  const currentShort = shorts[activeIndex] || shorts[0];
  const creator = getCreator(currentShort.creatorId);

  const goNext = () => {
    setActiveIndex((idx) => (idx + 1) % shorts.length);
    setElapsed(0);
    setPlaying(true);
    setCommentOpen(false);
  };

  const goPrev = () => {
    setActiveIndex((idx) => (idx - 1 + shorts.length) % shorts.length);
    setElapsed(0);
    setPlaying(true);
    setCommentOpen(false);
  };

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= currentShort.durationSeconds) return 0;
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [playing, currentShort.durationSeconds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const isLiked = likedShortIds.includes(currentShort.id);
  const isSaved = savedShortIds.includes(currentShort.id);
  const following = creator ? isFollowing(creator.id) : false;
  const progressPct = Math.min(100, (elapsed / currentShort.durationSeconds) * 100);

  const handleAddShortComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newShortComment.trim()) return;
    setShortComments((prev) => ({
      ...prev,
      [currentShort.id]: [newShortComment.trim(), ...(prev[currentShort.id] || [])],
    }));
    setNewShortComment('');
    showToast('Short comment added (local)', 'success');
  };

  return (
    <div className="flex h-[calc(100vh-53px)] md:h-screen w-full items-center justify-center bg-[#050507] px-2 sm:px-6 py-2 sm:py-4 overflow-hidden">
      <div className="flex items-center gap-4 sm:gap-6 h-full max-h-[820px]">
        <div className="relative h-full aspect-[9/16] max-w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
          <div
            onClick={() => setPlaying((p) => !p)}
            className="relative h-full w-full cursor-pointer"
          >
            <MediaImage
              src={currentShort.thumbnailUrl}
              alt={currentShort.title}
              className={`h-full w-full object-cover transition-transform duration-700 ${
                playing ? 'scale-[1.03]' : 'scale-100 brightness-75'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/45" />

            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm ring-1 ring-white/15">
                  SHORTS · {activeIndex + 1}/{shorts.length}
                </span>
                <span className="rounded-full bg-black/65 px-2.5 py-1 text-[10px] text-zinc-300 backdrop-blur-sm">
                  {formatDuration(elapsed)} / {currentShort.durationLabel} (3m max)
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMuted((m) => !m);
                }}
                className="rounded-full bg-black/65 p-2 text-white backdrop-blur-sm hover:bg-black/85 cursor-pointer"
                aria-label={muted ? 'Unmute' : 'Mute'}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            {!playing && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/65 text-white ring-1 ring-white/25 backdrop-blur-sm">
                  <Play className="h-7 w-7 fill-white ml-0.5" />
                </div>
              </div>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-4 left-3.5 right-16 sm:right-4 space-y-2.5"
            >
              {creator && (
                <div className="flex items-center gap-2.5">
                  <Link to={`/profile/${creator.username}`} className="shrink-0">
                    <MediaImage
                      src={creator.avatar}
                      alt={creator.displayName}
                      className="h-9 w-9 rounded-full object-cover ring-2 ring-white/25"
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <Link
                        to={`/profile/${creator.username}`}
                        className="text-sm font-semibold text-white hover:underline truncate"
                      >
                        @{creator.username}
                      </Link>
                      {creator.verified && <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />}
                    </div>
                  </div>
                  {creator.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => toggleFollow(creator.id)}
                      className={`ml-1 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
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
                  {currentShort.title}
                </h2>
                <p className="mt-1 text-xs text-zinc-200 line-clamp-2">{currentShort.caption}</p>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-zinc-300">
                <Music2 className="h-3.5 w-3.5 text-pink-400 shrink-0" />
                <span className="truncate">{currentShort.audioTitle}</span>
              </div>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              className="sm:hidden absolute bottom-20 right-2.5 flex flex-col items-center gap-4"
            >
              <button
                type="button"
                onClick={() => toggleLikeShort(currentShort.id)}
                className="flex flex-col items-center gap-1 text-white"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm">
                  <Heart className={`h-5 w-5 ${isLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
                </span>
                <span className="text-[10px] font-semibold">
                  {formatCompactNumber(currentShort.likesCount + (isLiked ? 1 : 0))}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCommentOpen((c) => !c)}
                className="flex flex-col items-center gap-1 text-white"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold">
                  {formatCompactNumber(currentShort.commentsCount)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => toggleSaveShort(currentShort.id)}
                className="flex flex-col items-center gap-1 text-white"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm">
                  <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-violet-400 text-violet-400' : ''}`} />
                </span>
                <span className="text-[10px] font-semibold">Save</span>
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white"
                aria-label="Next Short"
              >
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15">
            <div
              className="h-full scrollify-gradient transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {commentOpen && (
            <div className="absolute inset-x-0 bottom-0 z-20 flex h-[62%] flex-col rounded-t-2xl border-t border-white/15 bg-zinc-950/95 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <span className="text-xs font-semibold text-white">
                  Short Comments ({(shortComments[currentShort.id] || []).length})
                </span>
                <button
                  type="button"
                  onClick={() => setCommentOpen(false)}
                  className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {(shortComments[currentShort.id] || []).length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-6">
                    Be the first to react to this Short.
                  </p>
                ) : (
                  (shortComments[currentShort.id] || []).map((c, idx) => (
                    <div key={idx} className="rounded-xl bg-white/5 px-3 py-2 text-xs text-zinc-200">
                      {c}
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={handleAddShortComment}
                className="flex gap-2 border-t border-white/10 p-3"
              >
                <input
                  type="text"
                  value={newShortComment}
                  onChange={(e) => setNewShortComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 rounded-xl bg-zinc-900 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none ring-1 ring-white/10"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Post
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="hidden sm:flex flex-col items-center justify-between h-full py-2">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={goPrev}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              title="Previous Short (Arrow Up)"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              title="Next Short (Arrow Down)"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              title={playing ? 'Pause (Space)' : 'Play (Space)'}
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white" />}
            </button>

            <button
              type="button"
              onClick={() => toggleLikeShort(currentShort.id)}
              className="flex flex-col items-center gap-1 cursor-pointer group"
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                  isLiked
                    ? 'border-pink-500/40 bg-pink-500/20 text-pink-400'
                    : 'border-white/10 bg-zinc-900 text-zinc-200 group-hover:bg-zinc-800'
                }`}
              >
                <Heart className={`h-5 w-5 ${isLiked ? 'fill-pink-500' : ''}`} />
              </span>
              <span className="text-[11px] font-medium text-zinc-400">
                {formatCompactNumber(currentShort.likesCount + (isLiked ? 1 : 0))}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCommentOpen((c) => !c)}
              className="flex flex-col items-center gap-1 cursor-pointer group"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-200 group-hover:bg-zinc-800">
                <MessageCircle className="h-5 w-5" />
              </span>
              <span className="text-[11px] font-medium text-zinc-400">
                {formatCompactNumber(currentShort.commentsCount)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleSaveShort(currentShort.id)}
              className="flex flex-col items-center gap-1 cursor-pointer group"
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                  isSaved
                    ? 'border-violet-500/40 bg-violet-500/20 text-violet-300'
                    : 'border-white/10 bg-zinc-900 text-zinc-200 group-hover:bg-zinc-800'
                }`}
              >
                <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-violet-400' : ''}`} />
              </span>
              <span className="text-[11px] font-medium text-zinc-400">
                {isSaved ? 'Saved' : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => showToast('Short link copied to clipboard', 'info')}
              className="flex flex-col items-center gap-1 cursor-pointer group"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-200 group-hover:bg-zinc-800">
                <Share2 className="h-5 w-5" />
              </span>
              <span className="text-[11px] font-medium text-zinc-400">
                {formatCompactNumber(currentShort.sharesCount)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
