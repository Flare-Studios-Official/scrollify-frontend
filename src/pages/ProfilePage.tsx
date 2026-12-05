import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Film,
  Grid3X3,
  Info,
  MapPin,
  MessageSquare,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';
import { PostCard } from '../components/PostCard';

export function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const {
    creators,
    currentUser,
    posts,
    shorts,
    isFollowing,
    toggleFollow,
    switchUser,
    setCreateModalOpen,
  } = useScrollify();

  const [tab, setTab] = useState<'posts' | 'videos' | 'shorts' | 'about'>('posts');

  const profile = useMemo(() => {
    if (!username) return currentUser;
    return (
      creators.find((c) => c.username.toLowerCase() === username.toLowerCase()) ||
      currentUser
    );
  }, [creators, username, currentUser]);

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
  const creatorShorts = useMemo(
    () => shorts.filter((s) => s.creatorId === profile.id),
    [shorts, profile.id]
  );

  return (
    <div className="mx-auto max-w-[1080px] px-3 sm:px-6 py-4 sm:py-6 space-y-6">
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="relative h-40 sm:h-56 w-full bg-zinc-900">
          <MediaImage
            src={profile.coverImage}
            alt={`${profile.displayName} cover`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>

        <div className="px-4 sm:px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 relative z-10">
            <div className="flex items-end gap-4">
              <MediaImage
                src={profile.avatar}
                alt={profile.displayName}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover ring-4 ring-[var(--bg-surface)] bg-black"
              />
              <div className="pb-1">
                <div className="flex items-center gap-1.5">
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    {profile.displayName}
                  </h1>
                  {profile.verified && <CheckCircle2 className="h-4 w-4 text-sky-400" />}
                </div>
                <p className="text-xs sm:text-sm text-zinc-400">
                  @{profile.username} · {profile.primaryCategory}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isSelf ? (
                <>
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
                    className="rounded-xl scrollify-gradient px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    + New Post
                  </button>
                  <Link
                    to="/studio"
                    className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-white/5"
                  >
                    Creator Studio
                  </Link>
                  <Link
                    to="/settings"
                    className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
                  >
                    Edit Profile
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => toggleFollow(profile.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                      following
                        ? 'border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-zinc-200'
                        : 'bg-white text-black hover:bg-zinc-200'
                    }`}
                  >
                    {following ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        Follow
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/messages?with=${profile.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-white/5 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Message
                  </button>
                  <button
                    type="button"
                    onClick={() => switchUser(profile.id)}
                    className="rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Preview as @{profile.username}
                  </button>
                </>
              )}
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-200">{profile.bio}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-zinc-500" />
              {profile.location}
            </span>
            <a
              href={profile.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sky-400 hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {profile.website.replace(/^https?:\/\//, '')}
            </a>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-zinc-500" />
              Joined {profile.joinedAt}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-6 text-sm">
            <div>
              <span className="font-bold text-[var(--text-primary)]">
                {formatCompactNumber(profile.followersCount + (following && !isSelf ? 1 : 0))}
              </span>{' '}
              <span className="text-zinc-500 text-xs">Followers</span>
            </div>
            <div>
              <span className="font-bold text-[var(--text-primary)]">
                {formatCompactNumber(profile.followingCount)}
              </span>{' '}
              <span className="text-zinc-500 text-xs">Following</span>
            </div>
            <div>
              <span className="font-bold text-[var(--text-primary)]">{creatorPosts.length}</span>{' '}
              <span className="text-zinc-500 text-xs">Posts</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 border-t border-[var(--border-subtle)] px-4 sm:px-6 overflow-x-auto no-scrollbar">
          {[
            { id: 'posts' as const, label: `Posts (${creatorPosts.length})`, icon: Grid3X3 },
            { id: 'videos' as const, label: `Videos (${creatorVideos.length})`, icon: Film },
            { id: 'shorts' as const, label: `Shorts (${creatorShorts.length})`, icon: Film },
            { id: 'about' as const, label: 'About', icon: Info },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                  tab === t.id
                    ? 'border-violet-500 text-[var(--text-primary)]'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'posts' && (
        <div className="space-y-4">
          {creatorPosts.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-zinc-500">
              No posts published yet.
            </div>
          ) : (
            creatorPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {tab === 'videos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {creatorVideos.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-zinc-500">
              No long-form videos yet.
            </div>
          ) : (
            creatorVideos.map((v) => <PostCard key={v.id} post={v} compact />)
          )}
        </div>
      )}

      {tab === 'shorts' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {creatorShorts.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-zinc-500">
              No Shorts posted by this creator yet.
            </div>
          ) : (
            creatorShorts.map((s) => (
              <Link
                key={s.id}
                to={`/shorts?id=${s.id}`}
                className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black"
              >
                <MediaImage
                  src={s.thumbnailUrl}
                  alt={s.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-xs font-semibold text-white line-clamp-2">{s.title}</p>
                  <p className="mt-1 text-[10px] text-zinc-300">
                    {formatCompactNumber(s.viewsCount)} views · {s.durationLabel}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === 'about' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            About {profile.displayName}
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed">{profile.bio}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--border-subtle)] text-xs">
            <div>
              <p className="text-zinc-500">Primary Category</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">{profile.primaryCategory}</p>
            </div>
            <div>
              <p className="text-zinc-500">Location</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">{profile.location}</p>
            </div>
            <div>
              <p className="text-zinc-500">Member Since</p>
              <p className="mt-1 font-semibold text-[var(--text-primary)]">{profile.joinedAt}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
