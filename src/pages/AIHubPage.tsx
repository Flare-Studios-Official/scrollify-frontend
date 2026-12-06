import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BrainCircuit,
  Globe2,
  Lock,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { CATEGORIES } from '../data/mockData';
import { MediaImage } from '../components/MediaImage';

type AISystemKey =
  | 'recommendations'
  | 'semantic'
  | 'intelligence'
  | 'ask-video'
  | 'language'
  | 'safety';

export function AIHubPage() {
  const { posts, settings, updateSettings, showToast } = useScrollify();
  const [activeSystem, setActiveSystem] = useState<AISystemKey>('ask-video');

  const videos = posts.filter((p) => p.type === 'video');
  const [selectedVideoId, setSelectedVideoId] = useState(videos[0]?.id || '');
  const selectedVideo = videos.find((v) => v.id === selectedVideoId) || videos[0];

  const [semanticQuery, setSemanticQuery] = useState('quiet workstation cooling vs thermal soak');
  const [askQuestion, setAskQuestion] = useState('');
  const [askHistory, setAskHistory] = useState<{ q: string; a: string; ts: string }[]>([
    {
      q: 'Which chassis had the lowest noise at full load?',
      a: 'The custom anodized aluminum enclosure measured 31.4 dBA at 50cm while keeping the SoC under 74°C.',
      ts: '14:10',
    },
  ]);
  const [captionLang, setCaptionLang] = useState('Japanese');
  const [safetyInput, setSafetyInput] = useState(
    'Sharing our 1080p thermal teardown and fan curve presets for creators.'
  );

  const semanticMatches = videos.filter((v) => {
    const words = semanticQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);
    if (words.length === 0) return true;
    const blob = `${v.title} ${v.caption} ${v.aiSummary || ''} ${v.category}`.toLowerCase();
    return words.some((w) => blob.includes(w));
  });

  const systems = [
    { id: 'recommendations' as const, name: '1. AI Recommendations', icon: Sliders, desc: 'Explainable feed weighting' },
    { id: 'semantic' as const, name: '2. AI Semantic Search', icon: Search, desc: 'Natural-language discovery' },
    { id: 'intelligence' as const, name: '3. Video Intelligence', icon: BrainCircuit, desc: 'Summaries, chapters & transcripts' },
    { id: 'ask-video' as const, name: '4. Ask This Video', icon: MessageSquare, desc: 'Timestamped Q&A companion' },
    { id: 'language' as const, name: '5. Language AI', icon: Globe2, desc: 'Multilingual live captions' },
    { id: 'safety' as const, name: '6. Safety AI', icon: ShieldCheck, desc: 'Moderation & trust scoring' },
  ];

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askQuestion.trim() || !selectedVideo) return;
    setAskHistory((prev) => [
      ...prev,
      {
        q: askQuestion.trim(),
        a: `Simulated Answer: "${selectedVideo.title}" covers this around ${
          selectedVideo.chapters?.[1]?.time || '03:18'
        } (${selectedVideo.chapters?.[1]?.title || 'Key Walkthrough'}).`,
        ts: selectedVideo.chapters?.[1]?.time || '03:18',
      },
    ]);
    setAskQuestion('');
  };

  const safetyFlagged = /giveaway|phishing|scam|free crypto/i.test(safetyInput);

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
            <Sparkles className="h-6 w-6 text-[var(--accent-blue)]" />
            Scrollify AI Systems Showcase
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Interactive frontend previews for Scrollify’s 6 planned AI capabilities (no external AI models connected).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-500">
          <Lock className="h-3.5 w-3.5" />
          Private Messages Excluded
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {systems.map((sys) => {
          const Icon = sys.icon;
          const active = activeSystem === sys.id;
          return (
            <button
              key={sys.id}
              type="button"
              onClick={() => setActiveSystem(sys.id)}
              className={`pressable flex items-start gap-3 rounded-2xl border p-4 text-left cursor-pointer ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft-violet)] text-[var(--text-primary)]'
                  : 'theme-surface hover:border-[var(--border-strong)]'
              }`}
            >
              <div
                className={`rounded-xl p-2 ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--accent-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {sys.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">{sys.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="theme-surface rounded-2xl border p-5 sm:p-6">
        {activeSystem === 'recommendations' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  AI Recommendations — Explainable Feed Preferences
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Control which topics boost your "For you" stream and inspect why posts appear.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.contentPreferences.recommendationTransparency}
                  onChange={(e) => {
                    updateSettings((prev) => ({
                      ...prev,
                      contentPreferences: {
                        ...prev.contentPreferences,
                        recommendationTransparency: e.target.checked,
                      },
                    }));
                    showToast('Updated feed explanation preference');
                  }}
                  className="accent-[var(--accent-primary)]"
                />
                Show "Why this?" badges on Home feed
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const selected = settings.contentPreferences.interestedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      updateSettings((prev) => {
                        const list = prev.contentPreferences.interestedCategories;
                        return {
                          ...prev,
                          contentPreferences: {
                            ...prev.contentPreferences,
                            interestedCategories: selected
                              ? list.filter((c) => c !== cat)
                              : [...list, cat],
                          },
                        };
                      });
                    }}
                    className={`pressable rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeSystem === 'semantic' && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                AI Semantic Search (Simulated Concept Match)
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Query by natural-language intent rather than exact titles.
              </p>
            </div>
            <input
              type="text"
              value={semanticQuery}
              onChange={(e) => setSemanticQuery(e.target.value)}
              placeholder='Try: "how space docking works" or "tokyo rain synth"'
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-input)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(semanticMatches.length > 0 ? semanticMatches : videos.slice(0, 2)).map((vid) => (
                <Link
                  key={vid.id}
                  to={`/watch/${vid.id}`}
                  className="pressable flex gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 hover:border-[var(--accent-primary)]"
                >
                  <MediaImage
                    src={vid.mediaUrl}
                    alt={vid.title || vid.caption}
                    className="h-20 w-32 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                      Semantic Match · {vid.category}
                    </span>
                    <p className="text-xs font-semibold text-[var(--text-primary)] line-clamp-2 mt-0.5">
                      {vid.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 mt-1">
                      {vid.aiSummary || vid.caption}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {activeSystem === 'intelligence' && selectedVideo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Video Intelligence — Summary, Chapters & Transcript
              </h2>
              <select
                value={selectedVideo.id}
                onChange={(e) => setSelectedVideoId(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)]"
              >
                {videos.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <p className="text-xs font-bold text-[var(--accent-primary)]">Auto Summary</p>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selectedVideo.aiSummary || selectedVideo.caption}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <p className="text-xs font-bold text-[var(--accent-blue)]">Detected Chapters</p>
                <div className="space-y-1.5">
                  {(selectedVideo.chapters || []).map((ch) => (
                    <Link
                      key={ch.time}
                      to={`/watch/${selectedVideo.id}`}
                      className="flex items-center gap-2 text-xs text-[var(--text-primary)] hover:underline"
                    >
                      <span className="font-mono-num text-[var(--accent-blue)]">{ch.time}</span>
                      <span className="truncate">{ch.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <p className="text-xs font-bold text-[var(--accent-pink)]">Transcript Excerpt</p>
                <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                  {(selectedVideo.transcript || []).map((t, i) => (
                    <p key={i}>
                      <span className="font-mono-num text-[var(--accent-primary)]">[{t.time}] </span>
                      {t.line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSystem === 'ask-video' && selectedVideo && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-3">
              <MediaImage
                src={selectedVideo.mediaUrl}
                alt={selectedVideo.title || ''}
                className="aspect-video w-full rounded-xl object-cover border border-[var(--border-subtle)]"
              />
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {selectedVideo.title}
              </h3>
              <Link
                to={`/watch/${selectedVideo.id}`}
                className="inline-block text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Open full Watch page →
              </Link>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Ask This Video (Interactive Preview)
              </h2>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {askHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5"
                  >
                    <p className="text-xs font-semibold text-[var(--accent-primary)]">Q: {item.q}</p>
                    <p className="text-xs text-[var(--text-primary)]">{item.a}</p>
                    <Link
                      to={`/watch/${selectedVideo.id}`}
                      className="font-mono-num inline-block rounded bg-[var(--accent-soft-blue)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-blue)]"
                    >
                      Timestamp {item.ts}
                    </Link>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAsk} className="flex gap-2">
                <input
                  type="text"
                  value={askQuestion}
                  onChange={(e) => setAskQuestion(e.target.value)}
                  placeholder="Ask a question about this video..."
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="pressable inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  Ask
                </button>
              </form>
            </div>
          </div>
        )}

        {activeSystem === 'language' && selectedVideo && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Language AI — Multilingual Caption & Dub Preview
            </h2>
            <div className="flex flex-wrap gap-2">
              {Object.keys(
                selectedVideo.captionsByLang || {
                  English: '',
                  Spanish: '',
                  Japanese: '',
                  Korean: '',
                }
              ).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setCaptionLang(lang)}
                  className={`pressable rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                    captionLang === lang
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 text-center">
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                {captionLang} Live Caption Track
              </p>
              <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                {selectedVideo.captionsByLang?.[captionLang] ||
                  selectedVideo.captionsByLang?.English ||
                  selectedVideo.caption}
              </p>
            </div>
          </div>
        )}

        {activeSystem === 'safety' && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Safety AI — Pre-Publish & Moderation Classifier Preview
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Simulates automated policy checks in Creator Studio and Admin Moderation Queue. Private DMs are never scanned by AI recommendation or search models.
              </p>
            </div>
            <textarea
              rows={3}
              value={safetyInput}
              onChange={(e) => setSafetyInput(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <div
              className={`rounded-xl border p-4 text-xs flex items-center justify-between ${
                safetyFlagged
                  ? 'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-200'
                  : 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-200'
              }`}
            >
              <span>
                {safetyFlagged
                  ? '⚠ Simulated Flag: Promotional giveaway/scam pattern detected — routed to Admin Moderation Queue.'
                  : '✓ Verified Safe: Clean creator metadata with 98% simulated confidence.'}
              </span>
              <Link to="/admin" className="underline font-semibold shrink-0 ml-3">
                View Admin Queue →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
