import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Clock,
  Eye,
  FileEdit,
  Film,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Plus,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { STUDIO_ANALYTICS } from '../data/mockData';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

type StudioTab = 'overview' | 'content' | 'analytics' | 'audience' | 'comments';

export function StudioPage() {
  const {
    currentUser,
    posts,
    drafts,
    comments,
    getCreator,
    publishDraft,
    deleteDraft,
    deletePost,
    setCreateModalOpen,
    showToast,
  } = useScrollify();

  const [tab, setTab] = useState<StudioTab>('overview');
  const [chartMetric, setChartMetric] = useState<'views' | 'impressions' | 'watchHours'>('views');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [repliedIds, setRepliedIds] = useState<string[]>([]);

  const myPosts = useMemo(
    () => posts.filter((p) => p.creatorId === currentUser.id),
    [posts, currentUser.id]
  );

  const totalViews = myPosts.reduce((sum, p) => sum + p.viewsCount, 0) + 412000;

  const maxMetricVal = Math.max(
    ...STUDIO_ANALYTICS.viewsSeries.map((d) => d[chartMetric])
  );

  const handleReplySubmit = (commentId: string) => {
    if (!replyDrafts[commentId]?.trim()) return;
    setRepliedIds((prev) => [...prev, commentId]);
    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
    showToast('Studio reply posted (simulated)', 'success');
  };

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
            <LayoutDashboard className="h-6 w-6 text-[var(--accent-primary)]" />
            Creator Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Channel analytics, content management, drafts, and audience insights for @{currentUser.username}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="pressable inline-flex items-center gap-2 rounded-xl scrollify-gradient px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Create Content
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] pb-2">
        {(
          [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'content', label: `Content & Drafts (${myPosts.length + drafts.length})`, icon: Film },
            { id: 'analytics', label: 'Video Analytics', icon: BarChart3 },
            { id: 'audience', label: 'Audience Insights', icon: Users },
            { id: 'comments', label: 'Comment Management', icon: MessageSquare },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`pressable inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                tab === item.id
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {(tab === 'overview' || tab === 'analytics') && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            {[
              { label: 'Total Views (28d)', val: formatCompactNumber(totalViews), delta: '+18.4%', icon: Eye, color: 'text-[var(--accent-blue)]' },
              { label: 'Impressions', val: '1.45M', delta: '+14.2%', icon: TrendingUp, color: 'text-[var(--accent-primary)]' },
              { label: 'Watch Time', val: '32.9K hrs', delta: '+21.0%', icon: Clock, color: 'text-[var(--accent-pink)]' },
              { label: 'Engagement Rate', val: '8.7%', delta: '+1.3%', icon: Heart, color: 'text-emerald-500' },
              { label: 'Followers', val: formatCompactNumber(currentUser.followersCount), delta: '+4.2K', icon: Users, color: 'text-amber-500' },
            ].map((kpi) => {
              const KIcon = kpi.icon;
              return (
                <div key={kpi.label} className="theme-surface rounded-2xl border p-4">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{kpi.label}</span>
                    <KIcon className={`h-4 w-4 ${kpi.color}`} />
                  </div>
                  <p className="font-mono-num mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                    {kpi.val}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-emerald-500">
                    {kpi.delta} vs prior period (sample)
                  </p>
                </div>
              );
            })}
          </div>

          <div className="theme-surface rounded-2xl border p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  7-Day Channel Performance
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Interactive sample telemetry across views, impressions, and watch hours.
                </p>
              </div>
              <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 gap-1">
                {(
                  [
                    { id: 'views', label: 'Views' },
                    { id: 'impressions', label: 'Impressions' },
                    { id: 'watchHours', label: 'Watch Hours' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChartMetric(m.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                      chartMetric === m.id
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-52 pt-4">
              {STUDIO_ANALYTICS.viewsSeries.map((point) => {
                const value = point[chartMetric];
                const pct = Math.max(12, Math.round((value / maxMetricVal) * 100));
                return (
                  <div key={point.label} className="flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="font-mono-num text-[10px] text-[var(--text-muted)] group-hover:text-[var(--text-primary)]">
                      {formatCompactNumber(value)}
                    </span>
                    <div className="w-full max-w-[44px] flex-1 flex items-end">
                      <div
                        className="w-full rounded-t-xl scrollify-gradient transition-all duration-300 group-hover:opacity-90"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {point.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="theme-surface rounded-2xl border overflow-hidden">
            <div className="border-b border-[var(--border-subtle)] px-5 py-3.5 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Recent Content Performance
              </h2>
              <button
                type="button"
                onClick={() => setTab('content')}
                className="text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
              >
                Manage all →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-elevated)]">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Content</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Views</th>
                    <th className="px-4 py-3 font-semibold">Likes</th>
                    <th className="px-4 py-3 font-semibold">Safety AI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {posts.slice(0, 5).map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-5 py-3 max-w-xs">
                        <Link
                          to={p.type === 'video' ? `/watch/${p.id}` : '/'}
                          className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] line-clamp-1"
                        >
                          {p.title || p.caption}
                        </Link>
                      </td>
                      <td className="px-4 py-3 uppercase text-[var(--text-secondary)]">{p.type}</td>
                      <td className="font-mono-num px-4 py-3 text-[var(--text-primary)]">
                        {formatCompactNumber(p.viewsCount)}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-[var(--text-primary)]">
                        {formatCompactNumber(p.likesCount)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                          <ShieldCheck className="h-3 w-3" />
                          {p.aiSafetyStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="theme-surface rounded-2xl border p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Published Posts ({myPosts.length})
            </h2>
            <div className="space-y-3">
              {myPosts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {p.title || p.caption}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {p.type.toUpperCase()} · {formatCompactNumber(p.viewsCount)} views · {p.timestamp}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deletePost(p.id)}
                    className="pressable rounded-lg border border-rose-500/35 px-2.5 py-1 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="theme-surface rounded-2xl border p-5 space-y-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <FileEdit className="h-4 w-4 text-[var(--accent-primary)]" />
              Drafts & Scheduled ({drafts.length})
            </h2>
            <div className="space-y-3">
              {drafts.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No drafts saved right now.</p>
              ) : (
                drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                  >
                    <div className="min-w-0">
                      <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                        {d.status}
                      </span>
                      <p className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">
                        {d.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">{d.updatedAt}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => publishDraft(d.id)}
                        className="pressable rounded-lg bg-[var(--btn-solid-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--btn-solid-text)] cursor-pointer"
                      >
                        Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDraft(d.id)}
                        className="pressable rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-rose-500 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'audience' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="theme-surface rounded-2xl border p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Top Global Regions
            </h2>
            <div className="space-y-3">
              {STUDIO_ANALYTICS.audienceRegions.map((reg) => (
                <div key={reg.country} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-primary)] font-medium">{reg.country}</span>
                    <span className="font-mono-num text-[var(--text-muted)]">{reg.share}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full scrollify-gradient"
                      style={{ width: `${reg.share * 2.5}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="theme-surface rounded-2xl border p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Audience Age Distribution
            </h2>
            <div className="space-y-3">
              {STUDIO_ANALYTICS.ageSplit.map((age) => (
                <div key={age.range} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[var(--text-primary)] font-medium">{age.range} years</span>
                    <span className="font-mono-num text-[var(--text-muted)]">{age.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-blue)]"
                      style={{ width: `${age.pct * 1.8}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'comments' && (
        <div className="theme-surface rounded-2xl border p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Recent Community Comments
          </h2>
          <div className="space-y-3">
            {comments.map((c) => {
              const author = getCreator(c.authorId);
              if (!author) return null;
              const isReplied = repliedIds.includes(c.id);
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MediaImage
                        src={author.avatar}
                        alt={author.displayName}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {author.displayName}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{c.timestamp}</span>
                    </div>
                    {isReplied && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
                        Replied
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{c.text}</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[c.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                      placeholder="Write a creator reply..."
                      className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(c.id)}
                      className="pressable rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
