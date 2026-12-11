import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Compass,
  ExternalLink,
  Film,
  Grid3X3,
  Info,
  LayoutDashboard,
  MapPin,
  Maximize2,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { useFullscreen } from '../utils/fullscreen';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';
import { PostCard } from '../components/PostCard';

export function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const {
    creators,
    currentUser,
    updateCurrentProfile,
    posts,
    shorts,
    savedPostIds,
    isFollowing,
    toggleFollow,
    switchUser,
    setCreateModalOpen,
    showToast,
  } = useScrollify();

  const { isFullscreen, isSupported: fsSupported, toggleFullscreen } = useFullscreen();
  const [tab, setTab] = useState<'posts' | 'videos' | 'reels' | 'about'>('posts');
  const [menuOpen, setMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const profile = useMemo(() => {
    if (!username) return currentUser;
    return (
      creators.find((c) => c.username.toLowerCase() === username.toLowerCase()) ||
      currentUser
    );
  }, [creators, username, currentUser]);

  const [editName, setEditName] = useState(profile.displayName);
  const [editBio, setEditBio] = useState(profile.bio);
  const [editWebsite, setEditWebsite] = useState(profile.website);
  const [editLocation, setEditLocation] = useState(profile.location);

  const isSelf = profile.id === currentUser.id;
  const following = isFollowing(profile.id);

  const creatorPosts = useMemo(
    () => posts.filter((p) => p.creatorId === profile.id),
    [posts, profile.id]
  );
  const creatorVideos = useMemo(
    () => creatorPosts.filter((p) => p.type === 'video'),
    [creatorPosts]
  );
  const creatorReels = useMemo(
    () => shorts.filter((s) => s.creatorId === profile.id),
    [shorts, profile.id]
  );

  const totalViews30d =
    creatorPosts.reduce((sum, p) => sum + p.viewsCount, 0) +
    creatorReels.reduce((sum, s) => sum + s.viewsCount, 0);

  const openEditModal = () => {
    setEditName(currentUser.displayName);
    setEditBio(currentUser.bio);
    setEditWebsite(currentUser.website);
    setEditLocation(currentUser.location);
    setEditModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentProfile({
      displayName: editName.trim() || currentUser.displayName,
      bio: editBio.trim(),
      website: editWebsite.trim() || currentUser.website,
      location: editLocation.trim() || currentUser.location,
    });
    setEditModalOpen(false);
  };

  const handleShareProfile = () => {
    const url = `${window.location.origin}${import.meta.env.BASE_URL}profile/${profile.username}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast(`Copied @${profile.username} profile link`, 'info');
  };

  const profileTabs = [
    { id: 'posts' as const, label: 'Posts', count: creatorPosts.length, icon: Grid3X3 },
    { id: 'videos' as const, label: 'Videos', count: creatorVideos.length, icon: Film },
    { id: 'reels' as const, label: 'Reels', count: creatorReels.length, icon: Clapperboard },
    { id: 'about' as const, label: 'About', count: null, icon: Info },
  ];

  return (
    <div className="mx-auto max-w-[920px] px-3 sm:px-6 py-3 sm:py-6 space-y-5">
      {/* TOP BAR (Instagram-inspired clean header) */}
      <header className="relative flex items-center justify-between gap-3 py-1">
        <div className="relative">
          <button
            type="button"
            onClick={() => setSwitcherOpen((o) => !o)}
            className="pressable inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <span className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
              @{profile.username}
            </span>
            <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            <span className="h-2 w-2 rounded-full bg-[var(--accent-pink)]" />
          </button>

          {switcherOpen && (
            <div
              onMouseLeave={() => setSwitcherOpen(false)}
              className="animate-modal-in absolute left-0 top-11 z-40 w-64 rounded-2xl liquid-glass-strong p-2"
            >
              <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Switch Prototype Profile
              </p>
              <div className="mt-1 max-h-60 overflow-y-auto space-y-0.5">
                {creators.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      switchUser(c.id);
                      setSwitcherOpen(false);
                      navigate('/profile');
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs cursor-pointer ${
                      c.id === currentUser.id
                        ? 'bg-[var(--accent-soft-violet)] font-semibold text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <MediaImage
                      src={c.avatar}
                      alt={c.displayName}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate">{c.displayName}</p>
                      <p className="truncate text-[10px] text-[var(--text-muted)]">@{c.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            aria-label="Create post"
            title="Create post"
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Plus className="h-5 w-5" />
          </button>

          <Link
            to="/studio"
            aria-label="Creator Studio"
            title="Creator Studio"
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            <BarChart3 className="h-4 w-4 text-[var(--accent-primary)]" />
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open profile menu"
            title="Settings, Studio & Tools"
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* INSTAGRAM-INSPIRED IDENTITY SECTION WITH ATMOSPHERIC COVER */}
      <section className="theme-surface overflow-hidden rounded-2xl border">
        {/* Dynamic Cover Backdrop */}
        <div className="relative h-24 sm:h-32 w-full overflow-hidden bg-gradient-to-r from-violet-600/35 via-pink-500/25 to-sky-500/30">
          {(creatorPosts[0]?.mediaUrl || creatorReels[0]?.thumbnailUrl) && (
            <img
              src={creatorPosts[0]?.mediaUrl || creatorReels[0]?.thumbnailUrl}
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover scale-110 blur-xl opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-transparent to-black/20" />
        </div>

        <div className="px-4 sm:px-6 pb-5 sm:pb-6 -mt-10 sm:-mt-12 relative space-y-5">
        <div className="flex items-end sm:items-center gap-4 sm:gap-7">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="rounded-full p-[3px] scrollify-gradient shadow-lg">
              <MediaImage
                src={profile.avatar}
                alt={profile.displayName}
                className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover ring-2 ring-[var(--bg-surface)] bg-black"
              />
            </div>
            {isSelf && (
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                aria-label="Add new post"
                className="pressable absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] ring-2 ring-[var(--bg-surface)] shadow-sm cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Display Name & Horizontal Stats */}
          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate">
                {profile.displayName}
              </h1>
              {profile.verified && (
                <CheckCircle2 className="h-4 w-4 text-[var(--accent-blue)] shrink-0" />
              )}
              <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                {profile.primaryCategory}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 max-w-sm">
              <div>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  {creatorPosts.length + creatorReels.length}
                </p>
                <p className="text-xs text-[var(--text-muted)]">posts</p>
              </div>
              <div>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  {formatCompactNumber(profile.followersCount + (following && !isSelf ? 1 : 0))}
                </p>
                <p className="text-xs text-[var(--text-muted)]">followers</p>
              </div>
              <div>
                <p className="font-mono-num text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  {formatCompactNumber(profile.followingCount)}
                </p>
                <p className="text-xs text-[var(--text-muted)]">following</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bio & Meta */}
        <div className="space-y-1.5">
          <p className="text-sm leading-relaxed text-[var(--text-secondary)] max-w-2xl">
            {profile.bio}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {profile.location}
            </span>
            <a
              href={profile.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-blue)] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {profile.website.replace(/^https?:\/\//, '')}
            </a>
          </div>
        </div>

        {/* Professional Dashboard Strip (matching reference screenshot) */}
        <Link
          to="/studio"
          className="pressable flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 hover:border-[var(--border-strong)]"
        >
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {isSelf ? 'Your dashboard' : 'Creator insights'}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              <span className="font-mono-num font-semibold text-[var(--text-secondary)]">
                {formatCompactNumber(totalViews30d)}
              </span>{' '}
              views in the last 30 days · Open Creator Studio
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
        </Link>

        {/* Action Buttons Row (Edit profile / Share profile OR Follow / Message) */}
        <div className="flex items-center gap-2">
          {isSelf ? (
            <>
              <button
                type="button"
                onClick={openEditModal}
                className="pressable flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                Edit profile
              </button>
              <button
                type="button"
                onClick={handleShareProfile}
                className="pressable flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                Share profile
              </button>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                aria-label="Open Settings"
                title="Settings"
                className="pressable flex h-9 sm:h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <Settings className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => toggleFollow(profile.id)}
                className={`pressable flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                  following
                    ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)] hover:bg-[var(--btn-solid-hover)]'
                }`}
              >
                {following ? (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    Follow
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/messages?with=${profile.id}`)}
                className="pressable flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                Message
              </button>
              <button
                type="button"
                onClick={handleShareProfile}
                aria-label="Share profile"
                className="pressable flex h-9 sm:h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Profile Icon + Label Tabs */}
        <div
          role="tablist"
          aria-label="Profile sections"
          className="grid grid-cols-4 border-t border-[var(--border-subtle)] -mx-4 sm:-mx-6 -mb-5 sm:-mb-6 px-2 pt-1"
        >
          {profileTabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{t.label}</span>
                {t.count !== null && (
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {t.count}
                  </span>
                )}
                <span
                  className={`absolute bottom-0 inset-x-4 h-[2px] rounded-full bg-[var(--accent-primary)] transition-transform duration-200 ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
        </div>
      </section>

      {/* TAB CONTENT */}
      {tab === 'posts' && (
        <div className="space-y-4">
          {creatorPosts.length === 0 ? (
            <div className="theme-surface rounded-2xl border p-10 text-center space-y-3">
              <p className="text-base font-bold text-[var(--text-primary)]">Create your first post</p>
              <p className="text-xs text-[var(--text-muted)]">
                Share a video, photo, or thought with your followers.
              </p>
              {isSelf && (
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="pressable rounded-xl scrollify-gradient px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Create
                </button>
              )}
            </div>
          ) : (
            creatorPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {tab === 'videos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {creatorVideos.length === 0 ? (
            <div className="col-span-full theme-surface rounded-2xl border p-10 text-center text-sm text-[var(--text-muted)]">
              No long-form videos yet.
            </div>
          ) : (
            creatorVideos.map((v) => <PostCard key={v.id} post={v} compact />)
          )}
        </div>
      )}

      {tab === 'reels' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {creatorReels.length === 0 ? (
            <div className="col-span-full theme-surface rounded-2xl border p-10 text-center text-sm text-[var(--text-muted)]">
              No Reels posted by this creator yet.
            </div>
          ) : (
            creatorReels.map((s) => (
              <Link
                key={s.id}
                to={`/reels?id=${s.id}`}
                className="pressable group relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black"
              >
                <MediaImage
                  src={s.thumbnailUrl}
                  alt={s.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-xs font-semibold text-white line-clamp-2">{s.title}</p>
                  <p className="font-mono-num mt-1 text-[10px] text-zinc-300">
                    {formatCompactNumber(s.viewsCount)} views · {s.durationLabel}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === 'about' && (
        <div className="theme-surface rounded-2xl border p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            About {profile.displayName}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{profile.bio}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[var(--border-subtle)] text-xs">
            <div>
              <p className="text-[var(--text-muted)]">Primary Category</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">{profile.primaryCategory}</p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Location</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">{profile.location}</p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Member Since</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">{profile.joinedAt}</p>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE MENU DRAWER (Settings, Creator Studio, Saved, Communities, AI Hub, Admin Demo) */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-drawer-right flex h-full w-80 max-w-[85vw] flex-col justify-between liquid-glass-strong border-l border-[var(--glass-border)] p-5 overflow-y-auto"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <span className="font-display text-base font-bold text-[var(--text-primary)]">
                  Account & Tools
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="pressable rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1">
                <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Account & Creator
                </p>
                {[
                  { to: '/settings', label: 'Settings & Sound', icon: Settings },
                  { to: '/studio', label: 'Creator Studio', icon: LayoutDashboard },
                  { to: '/saved', label: `Saved Library (${savedPostIds.length})`, icon: Bookmark },
                  { to: '/communities', label: 'Communities', icon: Users },
                  { to: '/explore', label: 'Explore Discovery', icon: Compass },
                  { to: '/search', label: 'Search', icon: Search },
                  { to: '/ai', label: 'Scrollify AI Hub', icon: Sparkles },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className="pressable flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      <Icon className="h-4 w-4 text-[var(--accent-primary)]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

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
                    setMenuOpen(false);
                  }}
                  className="pressable flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4 text-[var(--accent-blue)]" />
                  <span>{isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen'}</span>
                </button>
              </div>

              {/* Separate Administrative Demo Path */}
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                  Administration (Demo Role)
                </p>
                <Link
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="pressable flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs font-semibold text-amber-600 dark:text-amber-300"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldAlert className="h-4 w-4" />
                    Admin Console
                  </span>
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px]">Demo</span>
                </Link>
                <p className="px-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  Admin Console is gated by role-based access in production and shown here for prototype verification only.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {editModalOpen && (
        <div
          onClick={() => setEditModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveProfile}
            className="animate-modal-in w-full max-w-md rounded-2xl liquid-glass-strong p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Edit profile
              </h2>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="pressable rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Website
                  </label>
                  <input
                    type="text"
                    value={editWebsite}
                    onChange={(e) => setEditWebsite(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="pressable rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pressable rounded-xl scrollify-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
