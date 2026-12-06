import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Film, Play, Sparkles } from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { CATEGORIES } from '../data/mockData';
import { Category } from '../types/scrollify';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

export function VideosPage() {
  const { posts, getCreator } = useScrollify();
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');

  const videos = useMemo(() => {
    return posts.filter((p) => {
      if (p.type !== 'video') return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      return true;
    });
  }, [posts, selectedCategory]);

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
            <Film className="h-6 w-6 text-[var(--accent-primary)]" />
            Long-Form Videos
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            In-depth storytelling, technical breakdowns, and creator sessions (up to 2h · 1080p max).
          </p>
        </div>
        <Link
          to="/ai"
          className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] hover:border-[var(--border-strong)]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Video Intelligence & Ask Video
        </Link>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`pressable shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {videos.length === 0 ? (
        <div className="theme-surface rounded-2xl border p-12 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            No long-form videos in {selectedCategory} yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((video) => {
            const creator = getCreator(video.creatorId);
            return (
              <Link
                key={video.id}
                to={`/watch/${video.id}`}
                className="theme-surface pressable group rounded-2xl border overflow-hidden hover:border-[var(--border-strong)] flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-black overflow-hidden">
                    <MediaImage
                      src={video.mediaUrl}
                      alt={video.title || video.caption}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/25">
                        <Play className="h-5 w-5 fill-white ml-0.5" />
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] text-white">
                      <span className="rounded bg-black/75 px-2 py-0.5 font-medium">
                        {video.maxResolution || '1080p'}
                      </span>
                      <span className="font-mono-num rounded bg-black/80 px-2 py-0.5">
                        {video.durationLabel || '12:00'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>{video.category}</span>
                      <span className="font-mono-num inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {formatCompactNumber(video.viewsCount)}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-display text-sm sm:text-base font-semibold text-[var(--text-primary)] line-clamp-2 group-hover:text-[var(--accent-primary)] transition-colors">
                      {video.title || video.caption}
                    </h2>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                      {video.caption}
                    </p>
                  </div>
                </div>
                {creator && (
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <MediaImage
                        src={creator.avatar}
                        alt={creator.displayName}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <span className="truncate text-xs font-semibold text-[var(--text-secondary)]">
                        {creator.displayName}
                      </span>
                      {creator.verified && (
                        <CheckCircle2 className="h-3 w-3 text-[var(--accent-blue)] shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">{video.timestamp}</span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
