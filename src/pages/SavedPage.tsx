import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  FolderPlus,
  LayoutGrid,
  List,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { formatCompactNumber } from '../utils/format';
import { MediaImage } from '../components/MediaImage';

export function SavedPage() {
  const {
    posts,
    shorts,
    savedPostIds,
    savedShortIds,
    toggleSavePost,
    toggleSaveShort,
    collections,
    createCollection,
    deleteCollection,
    togglePostInCollection,
    getCreator,
  } = useScrollify();

  const [tab, setTab] = useState<'all' | 'videos' | 'posts' | 'collections'>('all');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [creatingCollection, setCreatingCollection] = useState(false);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');

  const savedPosts = useMemo(
    () => posts.filter((p) => savedPostIds.includes(p.id)),
    [posts, savedPostIds]
  );

  const savedShorts = useMemo(
    () => shorts.filter((s) => savedShortIds.includes(s.id)),
    [shorts, savedShortIds]
  );

  const displayedPosts = useMemo(() => {
    if (selectedCollectionId) {
      const col = collections.find((c) => c.id === selectedCollectionId);
      if (!col) return [];
      return posts.filter((p) => col.postIds.includes(p.id));
    }
    if (tab === 'videos') return savedPosts.filter((p) => p.type === 'video');
    if (tab === 'posts') return savedPosts.filter((p) => p.type !== 'video');
    return savedPosts;
  }, [savedPosts, tab, selectedCollectionId, collections, posts]);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    createCollection(colName, colDesc);
    setColName('');
    setColDesc('');
    setCreatingCollection(false);
  };

  return (
    <div className="mx-auto max-w-[1180px] px-3 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2.5 text-[var(--text-primary)]">
            <Bookmark className="h-6 w-6 text-violet-400" />
            Saved Library
          </h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            {savedPosts.length} saved items · {savedShorts.length} Shorts · {collections.length} collections
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              className={`rounded-lg p-1.5 cursor-pointer ${
                layout === 'grid' ? 'bg-[var(--bg-elevated)] text-white' : 'text-zinc-500'
              }`}
              aria-label="Grid layout"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              className={`rounded-lg p-1.5 cursor-pointer ${
                layout === 'list' ? 'bg-[var(--bg-elevated)] text-white' : 'text-zinc-500'
              }`}
              aria-label="List layout"
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreatingCollection(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4" />
            New Collection
          </button>
        </div>
      </div>

      {creatingCollection && (
        <form
          onSubmit={handleCreateCollection}
          className="rounded-2xl border border-violet-500/40 bg-[var(--bg-surface)] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Create Saved Collection
            </h2>
            <button
              type="button"
              onClick={() => setCreatingCollection(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={colName}
              onChange={(e) => setColName(e.target.value)}
              placeholder="Collection name (e.g. Color Grading Refs)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              required
            />
            <input
              type="text"
              value={colDesc}
              onChange={(e) => setColDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Collection
            </button>
          </div>
        </form>
      )}

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'all', label: 'All Saved' },
            { id: 'videos', label: 'Saved Videos' },
            { id: 'posts', label: 'Saved Posts' },
            { id: 'collections', label: `Collections (${collections.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setSelectedCollectionId(null);
            }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === t.id && !selectedCollectionId
                ? 'bg-white text-black'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-zinc-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'collections' && !selectedCollectionId ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((col) => {
            const previewPost = posts.find((p) => col.postIds.includes(p.id) && p.mediaUrl);
            return (
              <div
                key={col.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between"
              >
                <div
                  onClick={() => setSelectedCollectionId(col.id)}
                  className="cursor-pointer group"
                >
                  <div className="h-36 bg-[var(--bg-elevated)] overflow-hidden relative">
                    {previewPost?.mediaUrl ? (
                      <MediaImage
                        src={previewPost.mediaUrl}
                        alt={col.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                        Empty collection
                      </div>
                    )}
                    <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                      {col.postIds.length} items
                    </span>
                  </div>
                  <div className="p-4">
                    <h2 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:text-violet-300">
                      {col.name}
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400 line-clamp-2">{col.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5 text-[11px] text-zinc-500">
                  <span>{col.updatedAt}</span>
                  <button
                    type="button"
                    onClick={() => deleteCollection(col.id)}
                    className="text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {selectedCollectionId && (
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Viewing collection:{' '}
                <span className="text-violet-400">
                  {collections.find((c) => c.id === selectedCollectionId)?.name}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedCollectionId(null)}
                className="text-xs text-zinc-400 hover:text-white cursor-pointer"
              >
                ← Back to Collections
              </button>
            </div>
          )}

          {displayedPosts.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-zinc-500">
              No saved items in this view yet.
            </div>
          ) : (
            <div
              className={
                layout === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                  : 'space-y-3'
              }
            >
              {displayedPosts.map((item) => {
                const creator = getCreator(item.creatorId);
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden ${
                      layout === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col justify-between'
                    }`}
                  >
                    {item.mediaUrl && (
                      <Link
                        to={item.type === 'video' ? `/watch/${item.id}` : `/profile/${creator?.username}`}
                        className={`block bg-black overflow-hidden shrink-0 ${
                          layout === 'list' ? 'sm:w-56 aspect-video' : 'aspect-video w-full'
                        }`}
                      >
                        <MediaImage
                          src={item.mediaUrl}
                          alt={item.title || item.caption}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                    )}
                    <div className="flex-1 p-4 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500">
                          <span>{item.category} · {item.type.toUpperCase()}</span>
                          <span>{item.timestamp}</span>
                        </div>
                        <Link
                          to={item.type === 'video' ? `/watch/${item.id}` : `/profile/${creator?.username}`}
                          className="mt-1 block font-display text-sm font-semibold text-[var(--text-primary)] hover:text-violet-300 line-clamp-2"
                        >
                          {item.title || item.caption}
                        </Link>
                        {creator && (
                          <p className="mt-1 text-xs text-zinc-400">
                            {creator.displayName} · {formatCompactNumber(item.viewsCount)} views
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                        {selectedCollectionId ? (
                          <button
                            type="button"
                            onClick={() => togglePostInCollection(selectedCollectionId, item.id)}
                            className="text-xs text-rose-400 hover:underline cursor-pointer"
                          >
                            Remove from collection
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleSavePost(item.id)}
                            className="text-xs text-rose-400 hover:underline cursor-pointer"
                          >
                            Remove from saved
                          </button>
                        )}
                        <Link
                          to={item.type === 'video' ? `/watch/${item.id}` : '/'}
                          className="text-xs font-medium text-violet-400 hover:underline"
                        >
                          Open →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'all' && !selectedCollectionId && savedShorts.length > 0 && (
            <div className="space-y-3 pt-2">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Saved Shorts ({savedShorts.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {savedShorts.map((s) => (
                  <div
                    key={s.id}
                    className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-black group"
                  >
                    <Link to={`/shorts?id=${s.id}`} className="block h-full w-full">
                      <MediaImage
                        src={s.thumbnailUrl}
                        alt={s.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <p className="text-xs font-semibold text-white line-clamp-2">{s.title}</p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleSaveShort(s.id)}
                      className="absolute top-2 right-2 rounded-lg bg-black/75 px-2 py-1 text-[10px] text-rose-300 hover:bg-black cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
