import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Clapperboard,
  Home,
  Maximize2,
  MessageCircle,
  Minimize2,
  Monitor,
  Moon,
  Plus,
  Sun,
  User,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { useFullscreen } from '../utils/fullscreen';
import { BrandLogo } from './BrandLogo';
import { CommentsDrawer } from './CommentsDrawer';
import { CreatePostModal } from './CreatePostModal';
import { MediaImage } from './MediaImage';

export function AppLayout() {
  const {
    currentUser,
    creators,
    switchUser,
    unreadMessagesCount,
    unreadNotificationsCount,
    setCreateModalOpen,
    settings,
    updateSettings,
    playSound,
    toast,
    showToast,
  } = useScrollify();

  const { isFullscreen, isSupported: fsSupported, toggleFullscreen } = useFullscreen();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const location = useLocation();

  const primaryNav = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/reels', label: 'Reels', icon: Clapperboard, matchPaths: ['/reels', '/shorts'] },
    {
      to: '/messages',
      label: 'Messages',
      icon: MessageCircle,
      badge: unreadMessagesCount + unreadNotificationsCount,
    },
    { to: '/profile', label: 'Profile', icon: User, matchPaths: ['/profile'] },
  ];

  const isReelsView =
    location.pathname.startsWith('/reels') || location.pathname.startsWith('/shorts');

  const isRouteActive = (item: (typeof primaryNav)[number]) => {
    if (item.end) return location.pathname === '/';
    if (item.matchPaths) {
      return item.matchPaths.some((p) => location.pathname.startsWith(p));
    }
    return location.pathname.startsWith(item.to);
  };

  const cycleTheme = () => {
    const order: ('dark' | 'light' | 'system')[] = ['dark', 'light', 'system'];
    const next = order[(order.indexOf(settings.appearance.theme) + 1) % order.length];
    updateSettings((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, theme: next },
    }));
    showToast(
      `Appearance: ${next === 'system' ? 'System Default' : next === 'dark' ? 'Dark Mode' : 'Light Mode'}`,
      'info'
    );
  };

  const handleFullscreen = async () => {
    const res = await toggleFullscreen();
    if (!res.ok) {
      showToast(
        fsSupported
          ? 'Fullscreen permission was blocked by browser'
          : 'Fullscreen mode is not supported on this device',
        'info'
      );
    }
  };

  const ThemeIcon =
    settings.appearance.theme === 'light'
      ? Sun
      : settings.appearance.theme === 'dark'
      ? Moon
      : Monitor;

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] flex flex-col md:flex-row">
      {/* DESKTOP SIDEBAR (1280px+) — Strictly 4 Primary Nav Items */}
      <aside className="hidden xl:flex w-[244px] shrink-0 flex-col justify-between border-r border-[var(--glass-border)] liquid-glass rounded-none border-y-0 border-l-0 sticky top-0 h-screen z-30 px-3.5 py-5 transition-colors duration-200">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            <Link to="/" className="pressable inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-xl">
              <BrandLogo size="md" showWordmark />
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="relative space-y-1.5">
            {(() => {
              const activeIdx = Math.max(0, primaryNav.findIndex((i) => isRouteActive(i)));
              return (
                <span
                  aria-hidden="true"
                  className="liquid-tab-lens pointer-events-none absolute left-0 right-0 top-0 h-[42px] rounded-xl"
                  style={{ transform: `translateY(${activeIdx * 48}px)` }}
                />
              );
            })()}
            {primaryNav.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item);
              const isProfile = item.to === '/profile';
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => playSound('tab')}
                  className={`pressable-pill group relative z-10 flex h-[42px] items-center justify-between rounded-xl px-3.5 text-[14px] font-semibold transition-colors duration-150 ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    {isProfile ? (
                      <MediaImage
                        src={currentUser.avatar}
                        alt={currentUser.displayName}
                        className={`h-5 w-5 rounded-full object-cover ring-2 transition-transform ${
                          active
                            ? 'ring-[var(--accent-primary)] scale-105'
                            : 'ring-transparent group-hover:ring-[var(--border-strong)]'
                        }`}
                      />
                    ) : (
                      <Icon
                        className={`h-5 w-5 transition-transform duration-150 ${
                          active
                            ? 'text-[var(--accent-primary)] scale-105'
                            : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
                        }`}
                      />
                    )}
                    <span>{item.label}</span>
                  </span>

                  {item.badge && item.badge > 0 ? (
                    <span className="font-mono-num inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-[var(--accent-pink)] px-1.5 text-[11px] font-bold text-white shadow-xs">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="pressable flex items-center justify-center gap-2 rounded-xl scrollify-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:opacity-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create post</span>
          </button>
        </div>

        {/* Bottom Controls + Account Switcher */}
        <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={cycleTheme}
              className="pressable flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              title="Cycle theme: Dark / Light / System"
            >
              <ThemeIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span className="capitalize">{settings.appearance.theme}</span>
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              className="pressable flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              title={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                  <span>Exit</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Full</span>
                </>
              )}
            </button>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((o) => !o)}
              className="pressable flex w-full items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 hover:border-[var(--border-strong)] cursor-pointer text-left"
              title="Switch active prototype account"
            >
              <MediaImage
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-[var(--border-strong)] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                  {currentUser.displayName}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  @{currentUser.username}
                </p>
              </div>
            </button>

            {accountMenuOpen && (
              <div
                onMouseLeave={() => setAccountMenuOpen(false)}
                className="animate-modal-in absolute bottom-14 left-0 z-40 w-60 rounded-2xl liquid-glass-strong p-2"
              >
                <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Switch Prototype Account
                </p>
                <div className="mt-1 max-h-56 overflow-y-auto space-y-0.5">
                  {creators.slice(0, 6).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        switchUser(c.id);
                        setAccountMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs cursor-pointer transition-colors ${
                        c.id === currentUser.id
                          ? 'bg-[var(--accent-soft-violet)] text-[var(--text-primary)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <MediaImage
                        src={c.avatar}
                        alt={c.displayName}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate">{c.displayName}</p>
                        <p className="truncate text-[10px] text-[var(--text-muted)]">
                          @{c.username}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* IPAD / TABLET FLOATING LIQUID GLASS CAPSULE (768px - 1279px) */}
      <aside
        aria-label="Tablet floating navigation"
        className="hidden md:flex xl:hidden fixed left-3.5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2.5 rounded-[28px] p-2 liquid-glass"
      >
        <Link
          to="/"
          aria-label="Scrollify Home"
          className="pressable p-1 rounded-2xl hover:bg-[var(--bg-hover)]"
        >
          <BrandLogo size="sm" showWordmark={false} />
        </Link>

        <div className="w-6 h-px bg-[var(--border-subtle)]" />

        <nav className="relative flex flex-col items-center gap-1.5">
          {(() => {
            const activeIdx = Math.max(0, primaryNav.findIndex((i) => isRouteActive(i)));
            return (
              <span
                aria-hidden="true"
                className="liquid-tab-lens pointer-events-none absolute left-0 top-0 h-11 w-11 rounded-2xl"
                style={{ transform: `translateY(${activeIdx * 50}px)` }}
              />
            );
          })()}
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item);
            const isProfile = item.to === '/profile';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={item.label}
                aria-label={item.label}
                onClick={() => playSound('tab')}
                className={`pressable-pill relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-150 ${
                  active
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isProfile ? (
                  <MediaImage
                    src={currentUser.avatar}
                    alt={currentUser.displayName}
                    className={`h-6 w-6 rounded-full object-cover ring-2 ${
                      active ? 'ring-[var(--accent-primary)]' : 'ring-transparent'
                    }`}
                  />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
                {item.badge && item.badge > 0 ? (
                  <span className="font-mono-num absolute top-1 right-1 min-w-4 h-4 rounded-full bg-[var(--accent-pink)] px-1 text-[9px] font-bold text-white flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="w-6 h-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          aria-label="Create post"
          title="Create post"
          className="pressable flex h-10 w-10 items-center justify-center rounded-2xl scrollify-gradient text-white shadow-sm cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          aria-label={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
          title={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}
          className="pressable flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </aside>

      {/* MAIN CONTENT VIEWPORT */}
      <main
        className={`flex-1 min-w-0 md:pl-20 xl:pl-0 ${
          isReelsView ? 'pb-0' : 'pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-10'
        }`}
      >
        <div key={location.pathname} className="animate-page-enter min-h-full">
          <Outlet />
        </div>
      </main>

      {/* MOBILE BOTTOM LIQUID GLASS BAR (< 768px) — Strictly 4 Items */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 md:hidden liquid-glass border-t border-[var(--glass-border)] px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="relative mx-auto max-w-md grid grid-cols-4 items-center gap-1">
          {(() => {
            const activeIdx = Math.max(0, primaryNav.findIndex((i) => isRouteActive(i)));
            return (
              <span
                aria-hidden="true"
                className="liquid-tab-lens pointer-events-none absolute inset-y-0 left-0 w-1/4 rounded-2xl"
                style={{ transform: `translateX(${activeIdx * 100}%)` }}
              />
            );
          })()}
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item);
            const isProfile = item.to === '/profile';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                aria-label={item.label}
                onClick={() => playSound('tab')}
                className={`pressable-pill relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 transition-colors duration-150 ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="relative flex items-center justify-center">
                  {isProfile ? (
                    <MediaImage
                      src={currentUser.avatar}
                      alt={currentUser.displayName}
                      className={`h-5 w-5 rounded-full object-cover ring-2 transition-transform ${
                        active ? 'ring-[var(--accent-primary)] scale-105' : 'ring-transparent'
                      }`}
                    />
                  ) : (
                    <Icon
                      className={`h-5 w-5 transition-transform ${
                        active ? 'text-[var(--accent-primary)] scale-105' : ''
                      }`}
                    />
                  )}
                  {item.badge && item.badge > 0 ? (
                    <span className="font-mono-num absolute -top-1.5 -right-2.5 min-w-4 h-4 rounded-full bg-[var(--accent-pink)] px-1 text-[9px] font-bold text-white flex items-center justify-center">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`text-[10.5px] font-semibold tracking-tight ${
                    active ? 'text-[var(--accent-primary)]' : ''
                  }`}
                >
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <CreatePostModal />
      <CommentsDrawer />

      {toast && (
        <div className="animate-drawer-up fixed bottom-[calc(5.2rem+env(safe-area-inset-bottom))] md:bottom-5 right-4 z-50 rounded-2xl liquid-glass-strong px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)]">
          {toast.message}
        </div>
      )}
    </div>
  );
}
