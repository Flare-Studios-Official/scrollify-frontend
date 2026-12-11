import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  FileText,
  Globe2,
  Heart,
  ListVideo,
  MessageSquare,
  Send,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';
import { SimulatedPlayer } from '../components/SimulatedPlayer';

export function WatchPage() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const {
    posts,
    getCreator,
    currentUserId,
    currentUser,
    isFollowing,
    toggleFollow,
    likedPostIds,
    toggleLikePost,
    savedPostIds,
    toggleSavePost,
    getCommentsForPost,
    addComment,
    showToast,
  } = useScrollify();

  const video = useMemo(
    () =>
      posts.find((p) => p.id === videoId && p.type === 'video') ||
      posts.find((p) => p.type === 'video')!,
    [posts, videoId]
  );

  const creator = getCreator(video.creatorId);
  const relatedVideos = useMemo(
    () => posts.filter((p) => p.type === 'video' && p.id !== video.id),
    [posts, video.id]
  );

  const [seekSeconds, setSeekSeconds] = useState<number | null>(null);
  const [aiTab, setAiTab] = useState<'ask' | 'intel' | 'lang'>('ask');
  const [selectedCaptionLang, setSelectedCaptionLang] = useState<string>('English');
  const [commentText, setCommentText] = useState('');
  const [askInput, setAskInput] = useState('');
  const [askThread, setAskThread] = useState<
    { role: 'user' | 'ai'; text: string; timestamp?: string; seconds?: number }[]
  >(() => [
    {
      role: 'ai',
      text: `Ask This Video is ready (simulated preview). Ask a question about "${video.title}" or pick a prompt below.`,
    },
  ]);

  const postComments = getCommentsForPost(video.id);
  const isLiked = likedPostIds.includes(video.id);
  const isSaved = savedPostIds.includes(video.id);
  const following = creator ? isFollowing(creator.id) : false;

  const captionLanguages = Object.keys(
    video.captionsByLang || {
      English: video.caption,
      Spanish: `[Simulated ES] ${video.caption}`,
      Japanese: `[Simulated JA] ${video.caption}`,
    }
  );

  const activeCaptionLine =
    video.captionsByLang?.[selectedCaptionLang] ||
    `[${selectedCaptionLang} simulated caption] ${video.caption}`;

  const handleAskSubmit = (
    questionText: string,
    preset?: { timestamp: string; seconds: number; answer: string }
  ) => {
    const q = questionText.trim();
    if (!q) return;
    if (preset) {
      setAskThread((prev) => [
        ...prev,
        { role: 'user', text: q },
        {
          role: 'ai',
          text: preset.answer,
          timestamp: preset.timestamp,
          seconds: preset.seconds,
        },
      ]);
      return;
    }

    const matched = video.askVideoQA?.find((item) =>
      q
        .toLowerCase()
        .split(' ')
        .some((w) => w.length > 3 && item.question.toLowerCase().includes(w))
    );
    setAskThread((prev) => [
      ...prev,
      { role: 'user', text: q },
      matched
        ? {
            role: 'ai',
            text: matched.answer,
            timestamp: matched.timestamp,
            seconds: matched.seconds,
          }
        : {
            role: 'ai',
            text: `Simulated AI Note: Based on the transcript for "${video.title}", check the breakdown around ${
              video.chapters?.[1]?.time || '03:18'
            } (${video.chapters?.[1]?.title || 'Core section'}).`,
            timestamp: video.chapters?.[1]?.time || '03:18',
            seconds: video.chapters?.[1]?.seconds || 198,
          },
    ]);
    setAskInput('');
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(video.id, commentText);
    setCommentText('');
  };

  return (
    <div className="mx-auto max-w-[1220px] px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
        className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-5">
          <SimulatedPlayer
            title={video.title || video.caption}
            posterUrl={video.mediaUrl}
            durationSeconds={video.durationSeconds || 900}
            chapters={video.chapters}
            captionsText={activeCaptionLine}
            externalSeekSeconds={seekSeconds}
            onSeekHandled={() => setSeekSeconds(null)}
          />

          <div className="space-y-4">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug">
              {video.title || video.caption}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              {creator && (
                <div className="flex items-center gap-3">
                  <Link to={`/profile/${creator.username}`}>
                    <MediaImage
                      src={creator.avatar}
                      alt={creator.displayName}
                      className="h-11 w-11 rounded-full object-cover ring-1 ring-[var(--border-strong)]"
                    />
                  </Link>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/profile/${creator.username}`}
                        className="font-semibold text-sm text-[var(--text-primary)] hover:underline"
                      >
                        {creator.displayName}
                      </Link>
                      {creator.verified && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                      )}
                    </div>
                    <p className="font-mono-num text-xs text-[var(--text-muted)]">
                      {formatCompactNumber(creator.followersCount)} followers
                    </p>
                  </div>
                  {creator.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => toggleFollow(creator.id)}
                      className={`pressable ml-2 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                        following
                          ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                          : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]'
                      }`}
                    >
                      {following ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLikePost(video.id)}
                  className={`pressable inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    isLiked
                      ? 'border-pink-500/40 bg-[var(--accent-soft-pink)] text-[var(--accent-pink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isLiked ? 'fill-[var(--accent-pink)] text-[var(--accent-pink)]' : ''}`}
                  />
                  <span className="font-mono-num">{formatCompactNumber(video.likesCount)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleSavePost(video.id)}
                  className={`pressable inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    isSaved
                      ? 'border-violet-500/40 bg-[var(--accent-soft-violet)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      isSaved ? 'fill-[var(--accent-primary)] text-[var(--accent-primary)]' : ''
                    }`}
                  />
                  {isSaved ? 'Saved' : 'Save'}
                </button>

                <button
                  type="button"
                  onClick={() => showToast('Video link copied to clipboard', 'info')}
                  className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>
            </div>

            <div className="theme-surface rounded-2xl border p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                <span className="font-mono-num">{formatCompactNumber(video.viewsCount)} views</span>
                <span>·</span>
                <span>{video.timestamp}</span>
                <span>·</span>
                <span>{video.category}</span>
                <span>·</span>
                <span className="text-emerald-500 font-semibold">{video.aiSafetyStatus}</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {video.caption}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {video.hashtags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/search?q=${encodeURIComponent(tag)}`}
                    className="text-xs font-medium text-[var(--accent-blue)] hover:underline"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <section className="theme-surface rounded-2xl border p-4 sm:p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Comments (<span className="font-mono-num">{video.commentsCount}</span>)
            </h2>

            <form onSubmit={handleCommentSubmit} className="flex items-center gap-3">
              <MediaImage
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="h-9 w-9 rounded-full object-cover shrink-0"
              />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment to this video..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="pressable rounded-xl scrollify-gradient px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Comment
              </button>
            </form>

            <div className="space-y-4 pt-2">
              {postComments.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                  No comments yet. Start the discussion above.
                </p>
              ) : (
                postComments.map((c) => {
                  const author = getCreator(c.authorId);
                  if (!author) return null;
                  return (
                    <div key={c.id} className="flex gap-3">
                      <Link to={`/profile/${author.username}`} className="shrink-0">
                        <MediaImage
                          src={author.avatar}
                          alt={author.displayName}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      </Link>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {author.displayName}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">{c.timestamp}</span>
                        </div>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">{c.text}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Right AI Companion + Related */}
        <aside className="xl:col-span-4 space-y-5">
          <div className="theme-surface rounded-2xl border overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                <Sparkles className="h-4 w-4 text-[var(--accent-blue)]" />
                Video AI Companion
              </span>
              <span className="rounded-full bg-[var(--accent-soft-violet)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                Simulated Preview
              </span>
            </div>

            <div className="grid grid-cols-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 gap-1">
              {[
                { id: 'ask' as const, label: 'Ask Video', icon: MessageSquare },
                { id: 'intel' as const, label: 'Intelligence', icon: ListVideo },
                { id: 'lang' as const, label: 'Language AI', icon: Globe2 },
              ].map((t) => {
                const TIcon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAiTab(t.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${
                      aiTab === t.id
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <TIcon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4">
              {aiTab === 'ask' && (
                <div className="space-y-3">
                  <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
                    {askThread.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl p-3 text-xs leading-relaxed ${
                          msg.role === 'user'
                            ? 'ml-6 bg-[var(--accent-soft-violet)] text-[var(--text-primary)] border border-[var(--accent-primary)]/30'
                            : 'mr-2 bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.timestamp && msg.seconds != null && (
                          <button
                            type="button"
                            onClick={() => setSeekSeconds(msg.seconds!)}
                            className="font-mono-num mt-2 inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft-blue)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-blue)] cursor-pointer"
                          >
                            <Clock className="h-3 w-3" />
                            Jump to {msg.timestamp}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {video.askVideoQA && (
                    <div className="flex flex-wrap gap-1.5">
                      {video.askVideoQA.map((qa) => (
                        <button
                          key={qa.question}
                          type="button"
                          onClick={() => handleAskSubmit(qa.question, qa)}
                          className="pressable rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-left text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          {qa.question}
                        </button>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleAskSubmit(askInput);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={askInput}
                      onChange={(e) => setAskInput(e.target.value)}
                      placeholder="Ask about this video..."
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="pressable rounded-xl bg-[var(--accent-primary)] px-3 text-white cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}

              {aiTab === 'intel' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      AI Summary
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {video.aiSummary ||
                        'Video Intelligence summarizes key insights, extracts chapters, and generates time-synced transcripts.'}
                    </p>
                  </div>

                  {video.chapters && (
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                        Chapters (Click to seek)
                      </h3>
                      <div className="space-y-1.5">
                        {video.chapters.map((ch) => (
                          <button
                            key={ch.time}
                            type="button"
                            onClick={() => setSeekSeconds(ch.seconds)}
                            className="pressable flex w-full items-center gap-2.5 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-2 text-left text-xs hover:bg-[var(--bg-hover)] cursor-pointer"
                          >
                            <span className="font-mono-num text-[11px] font-semibold text-[var(--accent-blue)]">
                              {ch.time}
                            </span>
                            <span className="text-[var(--text-primary)] truncate">{ch.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {video.transcript && (
                    <div>
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" />
                        Transcript Snippet
                      </h3>
                      <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                        {video.transcript.map((row, idx) => (
                          <div key={idx} className="text-xs text-[var(--text-secondary)]">
                            <span className="font-mono-num text-[10px] text-[var(--accent-primary)] mr-2">
                              [{row.time}]
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {row.speaker}:{' '}
                            </span>
                            <span>{row.line}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {aiTab === 'lang' && (
                <div className="space-y-3">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Select a Language AI caption track to preview live subtitles directly on the player:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {captionLanguages.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setSelectedCaptionLang(lang)}
                        className={`pressable rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          selectedCaptionLang === lang
                            ? 'bg-[var(--accent-primary)] text-white'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Active {selectedCaptionLang} Caption Preview
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-primary)] leading-relaxed">
                      {activeCaptionLine}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Up Next & Related
            </h2>
            <div className="space-y-2.5">
              {relatedVideos.map((rel) => {
                const rCreator = getCreator(rel.creatorId);
                return (
                  <Link
                    key={rel.id}
                    to={`/watch/${rel.id}`}
                    className="theme-surface pressable flex gap-3 rounded-xl border p-2 hover:border-[var(--border-strong)] group"
                  >
                    <div className="relative w-36 aspect-video shrink-0 overflow-hidden rounded-lg bg-black">
                      <MediaImage
                        src={rel.mediaUrl}
                        alt={rel.title || rel.caption}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <span className="font-mono-num absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-white">
                        {rel.durationLabel}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 py-0.5">
                      <h3 className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2 group-hover:text-[var(--accent-primary)]">
                        {rel.title || rel.caption}
                      </h3>
                      <p className="mt-1 text-[11px] text-[var(--text-secondary)] truncate">
                        {rCreator?.displayName}
                      </p>
                      <p className="font-mono-num text-[10px] text-[var(--text-muted)]">
                        {formatCompactNumber(rel.viewsCount)} views · {rel.timestamp}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
