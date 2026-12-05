import { useState } from 'react';
import {
  Accessibility,
  Bell,
  Database,
  Eye,
  Globe,
  Lock,
  Palette,
  Settings,
  Shield,
  Sliders,
  User,
  UserX,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { CATEGORIES } from '../data/mockData';
import { MediaImage } from '../components/MediaImage';

type SettingsSection =
  | 'account'
  | 'profile'
  | 'privacy'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'accessibility'
  | 'language'
  | 'content'
  | 'blocked'
  | 'data';

const SECTIONS: { id: SettingsSection; label: string; icon: React.ElementType }[] = [
  { id: 'account', label: 'Account', icon: Settings },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'privacy', label: 'Privacy', icon: Eye },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'language', label: 'Language', icon: Globe },
  { id: 'content', label: 'Content Preferences', icon: Sliders },
  { id: 'blocked', label: 'Blocked Accounts', icon: UserX },
  { id: 'data', label: 'Data & Account Controls', icon: Database },
];

export function SettingsPage() {
  const {
    currentUser,
    settings,
    updateSettings,
    getCreator,
    unblockUser,
    showToast,
  } = useScrollify();

  const [section, setSection] = useState<SettingsSection>('account');
  const [displayNameInput, setDisplayNameInput] = useState(currentUser.displayName);
  const [bioInput, setBioInput] = useState(currentUser.bio);

  const toggleRow = (
    label: string,
    description: string,
    checked: boolean,
    onChange: (val: boolean) => void
  ) => (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4">
      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-zinc-400 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-violet-600' : 'bg-zinc-700'
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1160px] px-3 sm:px-6 py-5 space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">Settings</h1>
        <p className="text-sm text-zinc-400 mt-0.5">
          Manage your Scrollify preferences, appearance, accessibility, privacy, and account controls.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <nav className="md:col-span-4 lg:col-span-3 flex md:flex-col gap-1 overflow-x-auto no-scrollbar rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSection(sec.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  section === sec.id
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="md:col-span-8 lg:col-span-9 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
          {section === 'account' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Account Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={settings.account.email}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, email: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={settings.account.phone}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, phone: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Username</label>
                  <input
                    type="text"
                    value={settings.account.handle}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, handle: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Content Region</label>
                  <input
                    type="text"
                    value={settings.account.region}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, region: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast('Account settings updated locally', 'success')}
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
              >
                Save Account Changes
              </button>
            </div>
          )}

          {section === 'profile' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Profile Settings</h2>
              <div className="flex items-center gap-4">
                <MediaImage
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  className="h-16 w-16 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">{currentUser.displayName}</p>
                  <p className="text-xs text-zinc-400">@{currentUser.username}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Bio</label>
                <textarea
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <button
                type="button"
                onClick={() => showToast('Profile preview saved locally', 'success')}
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          )}

          {section === 'privacy' && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold mb-2">Privacy Controls</h2>
              {toggleRow(
                'Private Account',
                'Only approved followers can view your posts and Shorts.',
                settings.privacy.privateAccount,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    privacy: { ...p.privacy, privateAccount: val },
                  }))
              )}
              {toggleRow(
                'Show Activity Status',
                'Allow mutual connections to see when you are active.',
                settings.privacy.showActivityStatus,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    privacy: { ...p.privacy, showActivityStatus: val },
                  }))
              )}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-200 flex items-start gap-2.5">
                <Lock className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Direct messages and group chats are excluded from AI recommendation training and search indexing by architecture.
                </span>
              </div>
            </div>
          )}

          {section === 'security' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Security & Sessions</h2>
              {toggleRow(
                'Two-Factor Authentication (2FA)',
                'Require an authenticator code when signing in from new devices.',
                settings.security.twoFactorEnabled,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    security: { ...p.security, twoFactorEnabled: val },
                  }))
              )}
              {toggleRow(
                'Unrecognized Login Alerts',
                'Send a notification if a new browser or device accesses your account.',
                settings.security.loginAlerts,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    security: { ...p.security, loginAlerts: val },
                  }))
              )}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-zinc-400">Active Sessions (Sample)</p>
                {settings.security.activeSessions.map((s) => (
                  <div
                    key={s.device}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{s.device}</p>
                      <p className="text-zinc-400">
                        {s.location} · {s.lastActive}
                      </p>
                    </div>
                    {s.current ? (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Current
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => showToast(`Signed out ${s.device} (simulated)`)}
                        className="text-rose-400 hover:underline cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold mb-2">Notification Preferences</h2>
              {toggleRow('Likes', 'Notify when creators or followers like your posts.', settings.notifications.likes, (val) =>
                updateSettings((p) => ({ ...p, notifications: { ...p.notifications, likes: val } }))
              )}
              {toggleRow('Comments & Replies', 'Notify on new comments and thread replies.', settings.notifications.comments, (val) =>
                updateSettings((p) => ({ ...p, notifications: { ...p.notifications, comments: val } }))
              )}
              {toggleRow('New Followers', 'Notify when someone follows your profile.', settings.notifications.follows, (val) =>
                updateSettings((p) => ({ ...p, notifications: { ...p.notifications, follows: val } }))
              )}
              {toggleRow('Mentions', 'Notify when you are @mentioned in posts or communities.', settings.notifications.mentions, (val) =>
                updateSettings((p) => ({ ...p, notifications: { ...p.notifications, mentions: val } }))
              )}
            </div>
          )}

          {section === 'appearance' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Appearance</h2>
              <div className="grid grid-cols-2 gap-3">
                {(['dark', 'light'] as const).map((themeMode) => (
                  <button
                    key={themeMode}
                    type="button"
                    onClick={() => {
                      updateSettings((p) => ({
                        ...p,
                        appearance: { ...p.appearance, theme: themeMode },
                      }));
                      showToast(`Switched to ${themeMode} theme`, 'info');
                    }}
                    className={`rounded-xl border p-4 text-left capitalize cursor-pointer ${
                      settings.appearance.theme === themeMode
                        ? 'border-violet-500 bg-violet-500/15'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <p className="text-sm font-bold">{themeMode} Mode</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {themeMode === 'dark'
                        ? 'Deep black & charcoal (Default)'
                        : 'High-clarity daylight mode'}
                    </p>
                  </button>
                ))}
              </div>
              {toggleRow(
                'Compact Feed Density',
                'Slightly tighten post spacing to scan more updates at once.',
                settings.appearance.compactFeed,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    appearance: { ...p.appearance, compactFeed: val },
                  }))
              )}
            </div>
          )}

          {section === 'accessibility' && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold mb-2">Accessibility</h2>
              {toggleRow(
                'Reduced Motion',
                'Minimize interface transitions and scale animations.',
                settings.accessibility.reducedMotion,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    accessibility: { ...p.accessibility, reducedMotion: val },
                  }))
              )}
              {toggleRow(
                'High Contrast Borders',
                'Increase border visibility around cards and controls.',
                settings.accessibility.highContrast,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    accessibility: { ...p.accessibility, highContrast: val },
                  }))
              )}
              {toggleRow(
                'Always Show Captions',
                'Enable Language AI subtitles by default on long-form videos.',
                settings.accessibility.alwaysShowCaptions,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    accessibility: { ...p.accessibility, alwaysShowCaptions: val },
                  }))
              )}
            </div>
          )}

          {section === 'language' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Language & Translation</h2>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Interface Language</label>
                <select
                  value={settings.language.interfaceLang}
                  onChange={(e) =>
                    updateSettings((p) => ({
                      ...p,
                      language: { ...p.language, interfaceLang: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                >
                  <option>English (US)</option>
                  <option>Español</option>
                  <option>日本語</option>
                  <option>한국어</option>
                  <option>Français</option>
                </select>
              </div>
              {toggleRow(
                'Auto-translate Video Captions (Language AI Preview)',
                'Automatically show translated captions when watching international creators.',
                settings.language.autoTranslateCaptions,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    language: { ...p.language, autoTranslateCaptions: val },
                  }))
              )}
            </div>
          )}

          {section === 'content' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Content Preferences</h2>
              <p className="text-xs text-zinc-400">
                Choose categories you want prioritized in your For You feed and Explore recommendations.
              </p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = settings.contentPreferences.interestedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        updateSettings((p) => ({
                          ...p,
                          contentPreferences: {
                            ...p.contentPreferences,
                            interestedCategories: selected
                              ? p.contentPreferences.interestedCategories.filter((c) => c !== cat)
                              : [...p.contentPreferences.interestedCategories, cat],
                          },
                        }))
                      }
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                        selected
                          ? 'bg-violet-600 text-white'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-zinc-300'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
              {toggleRow(
                'Filter Sensitive Content',
                'Hide content flagged for review by Safety AI.',
                settings.contentPreferences.hideSensitiveContent,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    contentPreferences: { ...p.contentPreferences, hideSensitiveContent: val },
                  }))
              )}
            </div>
          )}

          {section === 'blocked' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Blocked Accounts</h2>
              {settings.blockedUserIds.length === 0 ? (
                <p className="text-sm text-zinc-400">
                  You have not blocked any accounts. You can block a creator from any post's "..." menu.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {settings.blockedUserIds.map((uid) => {
                    const user = getCreator(uid);
                    if (!user) return null;
                    return (
                      <div
                        key={uid}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3"
                      >
                        <div className="flex items-center gap-3">
                          <MediaImage
                            src={user.avatar}
                            alt={user.displayName}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                          <div>
                            <p className="text-sm font-semibold">{user.displayName}</p>
                            <p className="text-xs text-zinc-400">@{user.username}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => unblockUser(uid)}
                          className="rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold hover:bg-white/5 cursor-pointer"
                        >
                          Unblock
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {section === 'data' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold">Data & Account Controls</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                This frontend prototype stores session state in memory only. When a backend is connected, you will be able to export full archives or schedule account deletion here.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => showToast('Simulated data export JSON prepared', 'info')}
                  className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold hover:bg-white/5 cursor-pointer"
                >
                  Request Data Export (Simulated)
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Account deactivation disabled in frontend prototype', 'info')}
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                >
                  Deactivate Account (Preview)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
