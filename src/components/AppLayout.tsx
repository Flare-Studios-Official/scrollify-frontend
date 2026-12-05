import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  Clapperboard,
  Compass,
  Film,
  Home,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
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
    toast,
  } = useScrollify();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const location = useLocation();

  const mainNav: {
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
    badge?: number;
  }[] = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/shorts', label: 'Shorts', icon: Clapperboard },
    { to: '/videos', label: 'Videos', icon: Film },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/messages', label: 'Messages', icon: MessageSquare, badge: unreadMessagesCount },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotificationsCount },
    { to: '/saved', label: 'Saved', icon: Bookmark },
    { to: '/communities', label: 'Communities', icon: Users },
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/studio', label: 'Creator Studio', icon: LayoutDashboard },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const secondaryNav: {
    to: string;
    label: string;
    icon: LucideIcon;
    end?: boolean;
    badge?: number;
  }[] = [
    { to: '/ai', label: 'Scrollify AI Hub', icon: Sparkles },
    { to: '/admin', label: 'Admin Console', icon: ShieldAlert },
  ];

  const isShortsView = location.pathname.startsWith('/shorts');

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] flex flex-col md:flex-row">
      <aside className="hidden md:flex md:w-[76px] xl:w-[248px] shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 h-screen z-30">
        <div className="flex flex-col flex-1 overflow-y-auto no-scrollbar px-3 py-4">
          <Link to="/" className="px-2 pb-4 flex items-center justify-center xl:justify-start">
            <span className="xl:hidden">
              <BrandLogo size="md" showWordmark={false} />
            </span>
            <span className="hidden xl:inline-flex">
              <BrandLogo size="md" showWordmark />
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="mb-4 flex items-center justify-center xl:justify-start gap-2.5 rounded-xl scrollify-gradient px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="hidden xl:inline">Create Post</span>
          </button>

          <nav className="space-y-0.5" aria-label="Primary Navigation">
            {mainNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) =>
                    `group relative flex items-center justify-center xl:justify-between rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] ring-1 ring-[var(--border-strong)]'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 ${
                            isActive ? 'text-violet-400' : 'text-zinc-400 group-hover:text-zinc-200'
                          }`}
                        />
                        <span className="hidden xl:inline">{item.label}</span>
                      </span>
                      {item.badge && item.badge > 0 ? (
                        <span className="hidden xl:inline-flex min-w-5 items-center justify-center rounded-full bg-pink-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      ) : null}
                      {item.badge && item.badge > 0 ? (
                        <span className="xl:hidden absolute top-1.5 right-2 h-2 w-2 rounded-full bg-pink-500" />
                      ) : null}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-0.5">
            <p className="hidden xl:block px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Platform Systems
            </p>
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  className={({ isActive }) =>
                    `flex items-center justify-center xl:justify-start gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--bg-elevated)] text-white ring-1 ring-[var(--border-strong)]'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                    }`
                  }
                >
                  <Icon className="h-[17px] w-[17px] shrink-0 text-sky-400" />
                  <span className="hidden xl:inline">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        <div className="relative border-t border-[var(--border-subtle)] p-3">
          <button
            type="button"
            onClick={() => setAccountMenuOpen((o) => !o)}
            className="flex w-full items-center justify-center xl:justify-start gap-2.5 rounded-xl p-1.5 hover:bg-white/5 transition-colors cursor-pointer"
            title="Switch active prototype profile"
          >
            <MediaImage
              src={currentUser.avatar}
              alt={currentUser.displayName}
              className="h-8 w-8 rounded-full object-cover ring-1 ring-white/15 shrink-0"
            />
            <div className="hidden xl:block min-w-0 text-left">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {currentUser.displayName}
              </p>
              <p className="truncate text-[11px] text-zinc-500">@{currentUser.username}</p>
            </div>
          </button>

          {accountMenuOpen && (
            <div
              onMouseLeave={() => setAccountMenuOpen(false)}
              className="absolute bottom-16 left-3 z-40 w-60 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 shadow-2xl"
            >
              <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Switch Prototype Account
              </p>
              <div className="mt-1 max-h-56 overflow-y-auto space-y-0.5">
                {creators.slice(0, 5).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      switchUser(c.id);
                      setAccountMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs cursor-pointer ${
                      c.id === currentUser.id
                        ? 'bg-violet-500/15 text-white'
                        : 'text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <MediaImage
                      src={c.avatar}
                      alt={c.displayName}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.displayName}</p>
                      <p className="truncate text-[10px] text-zinc-500">@{c.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex md:hidden items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 py-2.5">
        <Link to="/" className="flex items-center">
          <BrandLogo size="sm" showWordmark />
        </Link>
        <div className="flex items-center gap-1.5">
          <Link
            to="/search"
            className="rounded-lg p-2 text-zinc-300 hover:bg-white/5"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </Link>
          <Link
            to="/notifications"
            className="relative rounded-lg p-2 text-zinc-300 hover:bg-white/5"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-pink-500" />
            )}
          </Link>
          <Link
            to="/messages"
            className="relative rounded-lg p-2 text-zinc-300 hover:bg-white/5"
            aria-label="Messages"
          >
            <MessageSquare className="h-5 w-5" />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-pink-500" />
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-2 text-zinc-300 hover:bg-white/5 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
              <BrandLogo size="sm" showWordmark />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-1">
              {[...mainNav, ...secondaryNav].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[var(--bg-elevated)] text-white'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {'badge' in item && item.badge ? (
                      <span className="rounded-full bg-pink-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main
        className={`flex-1 min-w-0 ${
          isShortsView ? 'pb-16 md:pb-0' : 'pb-20 md:pb-10'
        }`}
      >
        <Outlet />
      </main>

      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex md:hidden items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md px-2 py-1.5"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium ${
              isActive ? 'text-white' : 'text-zinc-500'
            }`
          }
        >
          <Home className="h-5 w-5" />
          Home
        </NavLink>
        <NavLink
          to="/explore"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium ${
              isActive ? 'text-white' : 'text-zinc-500'
            }`
          }
        >
          <Compass className="h-5 w-5" />
          Explore
        </NavLink>
        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          aria-label="Create post"
          className="flex h-10 w-12 items-center justify-center rounded-xl scrollify-gradient text-white shadow-md cursor-pointer"
        >
          <Plus className="h-5 w-5" />
        </button>
        <NavLink
          to="/shorts"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium ${
              isActive ? 'text-white' : 'text-zinc-500'
            }`
          }
        >
          <Clapperboard className="h-5 w-5" />
          Shorts
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium ${
              isActive ? 'text-white' : 'text-zinc-500'
            }`
          }
        >
          <User className="h-5 w-5" />
          Profile
        </NavLink>
      </nav>

      <CreatePostModal />
      <CommentsDrawer />

      {toast && (
        <div className="fixed bottom-20 md:bottom-5 right-4 z-50 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] shadow-2xl">
          {toast.message}
        </div>
      )}
    </div>
  );
}
