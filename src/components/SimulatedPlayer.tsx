import { useEffect, useRef, useState } from 'react';
import {
  Captions,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { VideoChapter } from '../types/scrollify';
import { formatDuration } from '../utils/format';
import { MediaImage } from './MediaImage';

interface SimulatedPlayerProps {
  title: string;
  posterUrl?: string;
  durationSeconds: number;
  chapters?: VideoChapter[];
  captionsText?: string;
  externalSeekSeconds?: number | null;
  onSeekHandled?: () => void;
}

export function SimulatedPlayer({
  title,
  posterUrl,
  durationSeconds,
  chapters = [],
  captionsText,
  externalSeekSeconds,
  onSeekHandled,
}: SimulatedPlayerProps) {
  const { playSound } = useScrollify();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(14);
  const [muted, setMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [quality, setQuality] = useState<'1080p' | '720p' | '480p'>('1080p');
  const [speed, setSpeed] = useState<number>(1);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [seekBadge, setSeekBadge] = useState<{ label: string; key: number } | null>(null);

  const safeDuration = Math.min(Math.max(durationSeconds, 30), 7200); // Planned max: 2 hours (7200s)

  const togglePlay = () => {
    setPlaying((p) => {
      playSound(p ? 'pause' : 'play');
      return !p;
    });
  };

  const skipBy = (delta: number) => {
    setCurrentTime((prev) => Math.max(0, Math.min(safeDuration, prev + delta)));
    setSeekBadge({ label: delta > 0 ? `+${delta}s` : `${delta}s`, key: Date.now() });
    playSound('tap');
  };

  useEffect(() => {
    if (externalSeekSeconds != null) {
      setCurrentTime(Math.min(externalSeekSeconds, safeDuration));
      setPlaying(true);
      onSeekHandled?.();
    }
  }, [externalSeekSeconds, safeDuration, onSeekHandled]);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + speed;
        if (next >= safeDuration) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [playing, speed, safeDuration]);

  const progressPct = Math.min(100, (currentTime / safeDuration) * 100);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black shadow-xl select-none"
    >
      {/* Visual Viewport */}
      <div
        onClick={togglePlay}
        className="relative aspect-video w-full cursor-pointer overflow-hidden"
      >
        <MediaImage
          src={posterUrl}
          alt={title}
          className={`h-full w-full object-cover transition-all duration-700 ${
            playing ? 'scale-[1.03] brightness-95' : 'brightness-75'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/40" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-white/90">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-black/65 px-2 py-1 backdrop-blur-sm ring-1 ring-white/15">
              {playing ? '● Simulated Playback' : 'Preview Ready'}
            </span>
            <span className="rounded-md bg-black/65 px-2 py-1 backdrop-blur-sm text-zinc-300">
              Max {quality} · 2h platform limit
            </span>
          </div>
          <span className="hidden sm:inline-block rounded-md bg-black/65 px-2 py-1 backdrop-blur-sm text-zinc-300">
            {speed}x
          </span>
        </div>

        {/* Center Play Overlay when paused */}
        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full scrollify-gradient text-white shadow-lg transition-transform hover:scale-105">
              <Play className="h-7 w-7 fill-white ml-0.5" />
            </div>
          </div>
        )}

        {/* Seek Feedback Overlay (-10s / +10s) */}
        {seekBadge && (
          <div
            key={seekBadge.key}
            className="animate-modal-in pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 px-4 py-1.5 font-mono-num text-sm font-bold text-white backdrop-blur-md ring-1 ring-white/20"
          >
            {seekBadge.label}
          </div>
        )}

        {/* Language AI Captions Overlay */}
        {showCaptions && captionsText && (
          <div className="absolute bottom-16 left-4 right-4 flex justify-center pointer-events-none">
            <div className="max-w-2xl rounded-lg bg-black/80 px-3.5 py-1.5 text-center text-xs sm:text-sm text-white backdrop-blur-sm ring-1 ring-white/10">
              {captionsText}
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="bg-zinc-950/95 px-3 sm:px-4 pb-3 pt-2 border-t border-white/10">
        {/* Scrubbing Bar */}
        <div className="relative flex items-center py-1.5">
          <input
            type="range"
            min={0}
            max={safeDuration}
            value={Math.floor(currentTime)}
            onChange={(e) => setCurrentTime(Number(e.target.value))}
            aria-label="Seek video timeline"
            className="w-full h-1.5 appearance-none rounded-full bg-zinc-800 accent-violet-500 cursor-pointer"
            style={{
              background: `linear-gradient(to right, #ec4899 0%, #8b5cf6 ${progressPct}%, #27272a ${progressPct}%, #27272a 100%)`,
            }}
          />
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-200">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="pressable rounded-lg p-1.5 hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
            </button>

            <button
              type="button"
              onClick={() => skipBy(-10)}
              className="pressable rounded-lg p-1.5 hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex items-center gap-0.5 text-[11px]"
              aria-label="Rewind 10 seconds"
              title="Rewind 10s"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => skipBy(10)}
              className="pressable rounded-lg p-1.5 hover:bg-white/10 transition-colors cursor-pointer hidden sm:inline-flex items-center gap-0.5 text-[11px]"
              aria-label="Forward 10 seconds"
              title="Forward 10s"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                setMuted((m) => {
                  playSound(m ? 'unmute' : 'mute');
                  return !m;
                })
              }
              className="pressable rounded-lg p-1.5 hover:bg-white/10 transition-colors cursor-pointer"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="h-4 w-4 text-zinc-400" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <span className="font-mono-num text-[11px] text-zinc-300">
              {formatDuration(currentTime)} / {formatDuration(safeDuration)}
            </span>

            {chapters.length > 0 && (
              <span className="hidden md:inline-block truncate max-w-[220px] text-[11px] text-zinc-400 border-l border-white/10 pl-3">
                {
                  [...chapters]
                    .reverse()
                    .find((c) => currentTime >= c.seconds)?.title || chapters[0].title
                }
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button
              type="button"
              onClick={() => setShowCaptions((c) => !c)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                showCaptions ? 'bg-violet-500/20 text-violet-300' : 'text-zinc-400 hover:bg-white/10'
              }`}
              title="Toggle captions"
            >
              <Captions className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">CC</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((s) => !s)}
              className="rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/10 transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>{quality}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const el = containerRef.current || document.documentElement;
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                } else {
                  el.requestFullscreen?.().catch(() => {});
                }
              }}
              className="pressable rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="Toggle fullscreen"
            >
              <Maximize2 className="h-4 w-4" />
            </button>

            {settingsOpen && (
              <div className="animate-modal-in absolute bottom-10 right-0 z-30 w-52 rounded-2xl border border-white/20 bg-zinc-900/90 backdrop-blur-xl p-3 shadow-2xl space-y-2.5">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 mb-1">
                    Quality (Max 1080p)
                  </p>
                  <div className="flex gap-1">
                    {(['1080p', '720p', '480p'] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setQuality(q)}
                        className={`flex-1 rounded-md py-1 text-[11px] font-medium cursor-pointer ${
                          quality === q
                            ? 'bg-violet-500 text-white'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 mb-1">
                    Playback Speed
                  </p>
                  <div className="flex gap-1">
                    {[0.75, 1, 1.25, 1.5, 2].map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSpeed(sp)}
                        className={`flex-1 rounded-md py-1 text-[11px] font-medium cursor-pointer ${
                          speed === sp
                            ? 'bg-violet-500 text-white'
                            : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        }`}
                      >
                        {sp}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
