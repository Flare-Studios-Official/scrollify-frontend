import { useState } from 'react';
import {
  Accessibility,
  Bell,
  Database,
  Eye,
  Globe,
  Lock,
  Maximize2,
  Monitor,
  Moon,
  Palette,
  Settings,
  Shield,
  Sliders,
  Sun,
  User,
  UserX,
  Volume2,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { CATEGORIES } from '../data/mockData';
import { ThemePreference } from '../types/scrollify';
import { useFullscreen } from '../utils/fullscreen';
import { MediaImage } from '../components/MediaImage';

type SettingsSection =
  | 'account'
  | 'profile'
  | 'privacy'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'sound'
  | 'accessibility'
  | 'language'
  | 'content'
  | 'blocked'
  | 'data';

const SECTIONS: { id: SettingsSection; label: string; icon: React.ElementType }[] = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'sound', label: 'Sound Effects', icon: Volume2 },
  { id: 'account', label: 'Account', icon: Settings },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'privacy', label: 'Privacy', icon: Eye },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility },
  { id: 'language', label: 'Language', icon: Globe },
  { id: 'content', label: 'Content Preferences', icon: Sliders },
  { id: 'blocked', label: 'Blocked Accounts', icon: UserX },
  { id: 'data', label: 'Data & Controls', icon: Database },
];

export function SettingsPage() {
  const {
    currentUser,
    updateCurrentProfile,
    settings,
    resolvedTheme,
    updateSettings,
    getCreator,
    unblockUser,
    playSound,
    showToast,
  } = useScrollify();

  const { isFullscreen, isSupported: fsSupported, toggleFullscreen } = useFullscreen();
  const [section, setSection] = useState<SettingsSection>('appearance');
  const [displayNameInput, setDisplayNameInput] = useState(currentUser.displayName);
  const [bioInput, setBioInput] = useState(currentUser.bio);

  const toggleRow = (
    label: string,
    description: string,
    checked: boolean,
    onChange: (val: boolean) => void
  ) => (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`pressable relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-[var(--accent-primary)]' : 'bg-zinc-500/45'
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1100px] px-3 sm:px-6 py-5 space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">Settings</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
          Manage appearance, sound effects, privacy, accessibility, and account preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <nav className="theme-surface md:col-span-4 lg:col-span-3 flex md:flex-col gap-1 overflow-x-auto no-scrollbar rounded-2xl border p-2">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSection(sec.id)}
                className={`pressable flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  section === sec.id
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    section === sec.id ? 'text-[var(--accent-primary)]' : ''
                  }`}
                />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="theme-surface md:col-span-8 lg:col-span-9 rounded-2xl border p-5 sm:p-6 space-y-5">
          {section === 'appearance' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  Appearance & Display
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Choose Light, Dark, or follow your device’s System theme automatically. Currently active:{' '}
                  <strong className="text-[var(--text-primary)] capitalize">{resolvedTheme}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'dark' as ThemePreference,
                      label: 'Dark Mode',
                      desc: 'Deep obsidian & charcoal surfaces',
                      icon: Moon,
                    },
                    {
                      id: 'light' as ThemePreference,
                      label: 'Light Mode',
                      desc: 'High-clarity daylight contrast',
                      icon: Sun,
                    },
                    {
                      id: 'system' as ThemePreference,
                      label: 'System Default',
                      desc: 'Matches OS preference live',
                      icon: Monitor,
                    },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = settings.appearance.theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        updateSettings((p) => ({
                          ...p,
                          appearance: { ...p.appearance, theme: opt.id },
                        }));
                        showToast(`Theme set to ${opt.label}`, 'info');
                      }}
                      className={`pressable rounded-xl border p-4 text-left cursor-pointer ${
                        active
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft-violet)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 mb-2 ${
                          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                        }`}
                      />
                      <p className="text-sm font-bold text-[var(--text-primary)]">{opt.label}</p>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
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

              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Full Screen App Experience
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Expand Scrollify to the full browser screen where supported.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await toggleFullscreen();
                    if (!res.ok) {
                      showToast(
                        fsSupported
                          ? 'Fullscreen permission was blocked by browser'
                          : 'Fullscreen not supported on this device',
                        'info'
                      );
                    }
                  }}
                  className="pressable inline-flex items-center gap-1.5 rounded-xl bg-[var(--btn-solid-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-solid-text)] cursor-pointer shrink-0"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  {isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
                </button>
              </div>
            </div>
          )}

          {section === 'sound' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    UI Sound Effects
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Subtle synthesized Web Audio micro-sounds. Never plays before user interaction.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => playSound('like')}
                  className="pressable rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Test Sound
                </button>
              </div>

              {toggleRow(
                'Enable UI Sound Effects',
                'Master toggle for all interface feedback sounds.',
                settings.sound.enabled,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    sound: { ...p.sound, enabled: val },
                  }))
              )}

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                  <span>Sound Volume</span>
                  <span className="font-mono-num">{Math.round(settings.sound.volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(settings.sound.volume * 100)}
                  onChange={(e) =>
                    updateSettings((p) => ({
                      ...p,
                      sound: { ...p.sound, volume: Number(e.target.value) / 100 },
                    }))
                  }
                  className="w-full accent-[var(--accent-primary)] cursor-pointer"
                />
              </div>

              {toggleRow(
                'Interaction Sounds',
                'Subtle chimes for liking, saving, following creators, and publishing.',
                settings.sound.interactionSounds,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    sound: { ...p.sound, interactionSounds: val },
                  }))
              )}
              {toggleRow(
                'Messaging Sounds',
                'Soft audio cue when sending or receiving direct messages.',
                settings.sound.messageSounds,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    sound: { ...p.sound, messageSounds: val },
                  }))
              )}
              {toggleRow(
                'Notification Sounds',
                'Gentle alert tone for activity updates.',
                settings.sound.notificationSounds,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    sound: { ...p.sound, notificationSounds: val },
                  }))
              )}
              {toggleRow(
                'Optional Typing Feedback',
                'Soft subtle key tick when composing messages (Off by default).',
                settings.sound.typingSounds,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    sound: { ...p.sound, typingSounds: val },
                  }))
              )}
            </div>
          )}

          {section === 'account' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Account Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={settings.account.email}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, email: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={settings.account.phone}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, phone: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    value={settings.account.handle}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, handle: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    Content Region
                  </label>
                  <input
                    type="text"
                    value={settings.account.region}
                    onChange={(e) =>
                      updateSettings((p) => ({
                        ...p,
                        account: { ...p.account, region: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast('Account settings updated locally', 'success')}
                className="pressable rounded-xl bg-[var(--btn-solid-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-solid-text)] cursor-pointer"
              >
                Save Account Changes
              </button>
            </div>
          )}

          {section === 'profile' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Profile Settings
              </h2>
              <div className="flex items-center gap-4">
                <MediaImage
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  className="h-16 w-16 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {currentUser.displayName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">@{currentUser.username}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateCurrentProfile({
                    displayName: displayNameInput.trim() || currentUser.displayName,
                    bio: bioInput.trim(),
                  })
                }
                className="pressable rounded-xl bg-[var(--btn-solid-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-solid-text)] cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          )}

          {section === 'privacy' && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold mb-2 text-[var(--text-primary)]">
                Privacy Controls
              </h2>
              {toggleRow(
                'Private Account',
                'Only approved followers can view your posts and Reels.',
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
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-200 flex items-start gap-2.5">
                <Lock className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  Direct messages and group chats are excluded from AI recommendation training and search indexing by architecture.
                </span>
              </div>
            </div>
          )}

          {section === 'security' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Security & Sessions
              </h2>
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
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Active Sessions (Sample)
                </p>
                {settings.security.activeSessions.map((s) => (
                  <div
                    key={s.device}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{s.device}</p>
                      <p className="text-[var(--text-secondary)]">
                        {s.location} · {s.lastActive}
                      </p>
                    </div>
                    {s.current ? (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-500">
                        Current
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => showToast(`Signed out ${s.device} (simulated)`)}
                        className="text-rose-500 hover:underline cursor-pointer font-semibold"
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
              <h2 className="font-display text-lg font-bold mb-2 text-[var(--text-primary)]">
                Notification Preferences
              </h2>
              {toggleRow(
                'Likes',
                'Notify when creators or followers like your posts.',
                settings.notifications.likes,
                (val) =>
                  updateSettings((p) => ({ ...p, notifications: { ...p.notifications, likes: val } }))
              )}
              {toggleRow(
                'Comments & Replies',
                'Notify on new comments and thread replies.',
                settings.notifications.comments,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    notifications: { ...p.notifications, comments: val },
                  }))
              )}
              {toggleRow(
                'New Followers',
                'Notify when someone follows your profile.',
                settings.notifications.follows,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    notifications: { ...p.notifications, follows: val },
                  }))
              )}
              {toggleRow(
                'Mentions',
                'Notify when you are @mentioned in posts or communities.',
                settings.notifications.mentions,
                (val) =>
                  updateSettings((p) => ({
                    ...p,
                    notifications: { ...p.notifications, mentions: val },
                  }))
              )}
            </div>
          )}

          {section === 'accessibility' && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold mb-2 text-[var(--text-primary)]">
                Accessibility
              </h2>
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
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Language & Translation
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                  Interface Language
                </label>
                <select
                  value={settings.language.interfaceLang}
                  onChange={(e) =>
                    updateSettings((p) => ({
                      ...p,
                      language: { ...p.language, interfaceLang: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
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
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Content Preferences
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Choose categories you want prioritized in your For you feed and Explore recommendations.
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
                      className={`pressable rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                        selected
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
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
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Blocked Accounts
              </h2>
              {settings.blockedUserIds.length === 0 ? (
                <p className="text-sm text-[var(--text-secondary)]">
                  You have not blocked any accounts. You can block a creator from any post’s menu.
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
                            <p className="text-sm font-semibold text-[var(--text-primary)]">
                              {user.displayName}
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">@{user.username}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => unblockUser(uid)}
                          className="pressable rounded-lg border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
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
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Data & Account Controls
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Theme, sound, and accessibility preferences persist in browser localStorage. Feed posts and messages run in local prototype state until a backend is connected.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => showToast('Simulated data export JSON prepared', 'info')}
                  className="pressable rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  Request Data Export (Simulated)
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Account deactivation disabled in frontend prototype', 'info')}
                  className="pressable rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/20 cursor-pointer"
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
