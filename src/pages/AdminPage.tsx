import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Cpu,
  Database,
  Film,
  Server,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { ADMIN_METRICS } from '../data/mockData';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

type AdminTab = 'overview' | 'moderation' | 'users' | 'infrastructure';

export function AdminPage() {
  const { creators, moderationQueue, updateModerationStatus, toggleCreatorStatus } =
    useScrollify();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [userSearch, setUserSearch] = useState('');

  const pendingCount = moderationQueue.filter((m) => m.status === 'pending').length;

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-5 space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
              <ShieldAlert className="h-6 w-6 text-amber-500" />
              Scrollify Admin Console
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              Platform-wide telemetry, moderation queue, creator directory, and simulated Safety AI oversight.
            </p>
          </div>
          <span className="font-mono-num rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-500">
            ● Platform Health: {ADMIN_METRICS.platformUptime} Uptime
          </span>
        </div>

        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-200">
          <strong>Simulated Admin Prototype (Demo Role):</strong> All counts, storage usage, AI telemetry, and moderation actions are mock frontend state. Real RBAC and administrative permissions will live in the future backend.
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] pb-2">
        {[
          { id: 'overview' as const, label: 'Platform Overview' },
          { id: 'moderation' as const, label: `Moderation Queue (${pendingCount} pending)` },
          { id: 'users' as const, label: 'Users & Creators' },
          { id: 'infrastructure' as const, label: 'Storage & AI Usage' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pressable shrink-0 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { label: 'Total Users', val: ADMIN_METRICS.totalUsers, icon: Users },
              { label: 'Active Users (24h)', val: ADMIN_METRICS.activeUsers24h, icon: Activity },
              { label: 'Total Creators', val: ADMIN_METRICS.totalCreators, icon: Sparkles },
              { label: 'Total Videos', val: ADMIN_METRICS.totalVideos, icon: Film },
              { label: 'Total Posts', val: ADMIN_METRICS.totalPosts, icon: Server },
              { label: 'Pending Reports', val: `${pendingCount}`, icon: AlertTriangle },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="theme-surface rounded-2xl border p-4">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{stat.label}</span>
                    <Icon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </div>
                  <p className="font-mono-num mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
                    {stat.val}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="theme-surface rounded-2xl border p-5 space-y-3">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Recent Platform Activity
              </h2>
              <div className="space-y-2.5 text-xs">
                {[
                  { time: '2m ago', text: 'Safety AI auto-cleared 1,420 newly uploaded video thumbnails.' },
                  { time: '14m ago', text: 'High-severity phishing report queued for manual review (#mod-1).' },
                  { time: '29m ago', text: 'Creator milestone: @zenithplays crossed 1.24M followers.' },
                  { time: '1h ago', text: 'Storage node ap-northeast-1 scaled buffer pool (+120 TB).' },
                ].map((act, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[var(--bg-elevated)] px-3.5 py-2.5"
                  >
                    <span className="text-[var(--text-primary)]">{act.text}</span>
                    <span className="font-mono-num text-[var(--text-muted)] shrink-0">{act.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="theme-surface rounded-2xl border p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Platform Health & Latency
              </h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Median Video Start Time (1080p target)</span>
                  <span className="font-mono-num font-semibold text-emerald-500">
                    {ADMIN_METRICS.avgVideoStartMs} ms
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Storage Utilization</span>
                  <span className="font-mono-num font-semibold text-[var(--accent-blue)]">
                    {ADMIN_METRICS.storageUsedPB} PB / {ADMIN_METRICS.storageCapacityPB} PB
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full scrollify-gradient"
                    style={{
                      width: `${(ADMIN_METRICS.storageUsedPB / ADMIN_METRICS.storageCapacityPB) * 100}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[var(--text-secondary)]">Planned AI Daily Inference Load</span>
                  <span className="font-mono-num font-semibold text-[var(--accent-primary)]">
                    {ADMIN_METRICS.aiRequests24h}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="space-y-3">
          {moderationQueue.map((item) => {
            const creator = creators.find((c) => c.id === item.creatorId);
            return (
              <div
                key={item.id}
                className="theme-surface rounded-2xl border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        item.severity === 'high'
                          ? 'bg-rose-500/20 text-rose-500'
                          : item.severity === 'medium'
                          ? 'bg-amber-500/20 text-amber-500'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {item.severity} severity
                    </span>
                    <span className="text-xs text-[var(--text-muted)] uppercase">
                      {item.targetType}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">· {item.reportedAt}</span>
                    <span className="rounded-full bg-[var(--accent-soft-violet)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                      Safety AI: {item.aiConfidence}% confidence
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Reason: {item.reason} {creator ? `· Creator: @${creator.username}` : ''}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{item.aiNote}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold capitalize text-[var(--text-primary)]">
                    Status: {item.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateModerationStatus(item.id, 'approved')}
                    className="pressable inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 text-xs font-semibold text-emerald-500 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateModerationStatus(item.id, 'removed')}
                    className="pressable inline-flex items-center gap-1 rounded-xl bg-rose-500/15 border border-rose-500/35 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/25 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'users' && (
        <div className="theme-surface rounded-2xl border overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] p-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Creator & User Directory
            </h2>
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Filter creators..."
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] bg-[var(--bg-elevated)]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Account</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Followers</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Action (Simulated)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {creators
                  .filter(
                    (c) =>
                      !userSearch.trim() ||
                      c.displayName.toLowerCase().includes(userSearch.toLowerCase()) ||
                      c.username.toLowerCase().includes(userSearch.toLowerCase())
                  )
                  .map((c) => (
                    <tr key={c.id} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-5 py-3 flex items-center gap-2.5">
                        <MediaImage
                          src={c.avatar}
                          alt={c.displayName}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {c.displayName}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">@{c.username}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {c.primaryCategory}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-[var(--text-primary)]">
                        {formatCompactNumber(c.followersCount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            c.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleCreatorStatus(c.id)}
                          className="pressable rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                        >
                          {c.status === 'active' ? 'Restrict' : 'Restore'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'infrastructure' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="theme-surface rounded-2xl border p-5 space-y-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <Database className="h-4 w-4 text-[var(--accent-blue)]" />
              Storage Overview (Mock)
            </h2>
            <div className="space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex justify-between">
                <span>Long-form 1080p Video Assets</span>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">0.98 PB</span>
              </div>
              <div className="flex justify-between">
                <span>Vertical Reels (≤3m)</span>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">0.31 PB</span>
              </div>
              <div className="flex justify-between">
                <span>Images, Thumbnails & Transcripts</span>
                <span className="font-mono-num font-semibold text-[var(--text-primary)]">0.13 PB</span>
              </div>
            </div>
          </div>

          <div className="theme-surface rounded-2xl border p-5 space-y-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[var(--text-primary)]">
              <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
              6 Planned AI Systems Overview
            </h2>
            <div className="space-y-2.5">
              {ADMIN_METRICS.aiSystemBreakdown.map((sys) => (
                <div
                  key={sys.name}
                  className="flex items-center justify-between rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{sys.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{sys.status}</p>
                  </div>
                  <span className="font-mono-num font-semibold text-[var(--accent-blue)]">
                    {sys.share}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
