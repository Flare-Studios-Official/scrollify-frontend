import { useState } from 'react';
import {
  Eye,
  Film,
  Globe,
  Hash,
  Image as ImageIcon,
  Info,
  Lock,
  Save,
  Sparkles,
  Type,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { CATEGORIES } from '../data/mockData';
import { Category, PostType } from '../types/scrollify';
import { MediaImage } from './MediaImage';

const PRESET_THUMBNAILS = [
  {
    label: 'Studio Neon',
    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Desk Setup',
    url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Synth Rig',
    url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'City Night',
    url: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1000&q=80',
  },
];

export function CreatePostModal() {
  const {
    createModalOpen,
    setCreateModalOpen,
    currentUser,
    addPost,
    saveDraft,
    drafts,
    publishDraft,
    deleteDraft,
  } = useScrollify();

  const [tab, setTab] = useState<'compose' | 'drafts'>('compose');
  const [postType, setPostType] = useState<PostType>('video');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>(['#Scrollify', '#Creators']);
  const [category, setCategory] = useState<Category>('Technology');
  const [visibility, setVisibility] = useState<'public' | 'followers' | 'private'>('public');
  const [thumbnailUrl, setThumbnailUrl] = useState(PRESET_THUMBNAILS[0].url);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  if (!createModalOpen) return null;

  const handleAddHashtag = () => {
    const raw = hashtagInput.trim().replace(/^#*/, '');
    if (!raw) return;
    const tag = `#${raw.replace(/\s+/g, '')}`;
    if (!hashtags.includes(tag)) {
      setHashtags((prev) => [...prev, tag]);
    }
    setHashtagInput('');
  };

  const handleLocalFileMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    if (file.type.startsWith('image/')) {
      setThumbnailUrl(URL.createObjectURL(file));
    }
  };

  const handlePublish = () => {
    if (!caption.trim() && !title.trim()) return;
    addPost({
      creatorId: currentUser.id,
      type: postType,
      title: postType === 'video' ? title.trim() || 'Untitled Creator Video' : undefined,
      caption: caption.trim() || title.trim(),
      mediaUrl: postType === 'text' ? undefined : thumbnailUrl,
      durationSeconds: postType === 'video' ? 540 : undefined,
      durationLabel: postType === 'video' ? '9:00' : undefined,
      maxResolution: postType === 'video' ? '1080p' : undefined,
      category,
      hashtags,
      visibility,
    });
    setTitle('');
    setCaption('');
    setSelectedFileName(null);
    setCreateModalOpen(false);
  };

  const handleSaveDraft = () => {
    saveDraft({
      type: postType,
      title: title.trim() || 'Untitled Draft',
      caption: caption.trim() || 'Draft notes...',
      hashtags,
      visibility,
      category,
      thumbnailUrl: postType === 'text' ? undefined : thumbnailUrl,
      status: 'draft',
    });
    setTab('drafts');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              Create on Scrollify
            </h2>
            <div className="flex rounded-lg bg-[var(--bg-elevated)] p-0.5 border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setTab('compose')}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  tab === 'compose' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Composer
              </button>
              <button
                type="button"
                onClick={() => setTab('drafts')}
                className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  tab === 'drafts' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Drafts ({drafts.length})
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCreateModalOpen(false)}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-[var(--bg-elevated)] hover:text-white cursor-pointer"
            aria-label="Close composer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] bg-violet-500/10 px-5 py-2 text-xs text-violet-200">
          <Info className="h-3.5 w-3.5 text-violet-400 shrink-0" />
          <span>
            <strong>Simulated Frontend Upload:</strong> Publishing adds posts to your local browser session only. No real video transcoding or cloud upload occurs yet.
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'drafts' ? (
            <div className="space-y-3">
              {drafts.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500">
                  No local drafts saved yet.
                </div>
              ) : (
                drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {d.thumbnailUrl ? (
                        <MediaImage
                          src={d.thumbnailUrl}
                          alt={d.title}
                          className="h-14 w-24 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-14 w-24 items-center justify-center rounded-lg bg-zinc-900 text-zinc-500 shrink-0">
                          <Type className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase text-zinc-300">
                            {d.type}
                          </span>
                          <span className="text-[11px] text-zinc-500">{d.updatedAt}</span>
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">
                          {d.title}
                        </p>
                        <p className="truncate text-xs text-zinc-400">{d.caption}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          publishDraft(d.id);
                          setCreateModalOpen(false);
                        }}
                        className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
                      >
                        Publish (Simulated)
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDraft(d.id)}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : showPreview ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-400">Live Card Preview</span>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="text-xs font-medium text-violet-400 hover:underline cursor-pointer"
                >
                  Back to editor
                </button>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <div className="flex items-center gap-2.5">
                  <MediaImage
                    src={currentUser.avatar}
                    alt={currentUser.displayName}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {currentUser.displayName}
                    </p>
                    <p className="text-xs text-zinc-500">
                      @{currentUser.username} · {visibility} · {category}
                    </p>
                  </div>
                </div>
                {postType === 'video' && title && (
                  <h4 className="mt-3 font-display text-base font-semibold text-[var(--text-primary)]">
                    {title}
                  </h4>
                )}
                <p className="mt-2 text-sm text-zinc-300">
                  {caption || 'Your post caption preview will appear here...'}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {hashtags.map((h) => (
                    <span key={h} className="text-xs text-sky-400">
                      {h}
                    </span>
                  ))}
                </div>
                {postType !== 'text' && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                    <MediaImage
                      src={thumbnailUrl}
                      alt="Preview"
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'video' as PostType, label: 'Video Post', sub: 'Up to 2h · 1080p', icon: Film },
                  { id: 'image' as PostType, label: 'Image Post', sub: 'Photo / Artwork', icon: ImageIcon },
                  { id: 'text' as PostType, label: 'Text Post', sub: 'Thought / Update', icon: Type },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = postType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPostType(item.id)}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-violet-500/70 bg-violet-500/10 text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-violet-400' : ''}`} />
                      <div>
                        <p className="text-xs font-semibold">{item.label}</p>
                        <p className="text-[11px] text-zinc-500">{item.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {postType === 'video' && (
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Video Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Give your video a clear, engaging title..."
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Caption
                </label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Share context, behind-the-scenes notes, or start a discussion..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none resize-none"
                />
              </div>

              {postType !== 'text' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-zinc-400">
                      {postType === 'video' ? 'Thumbnail & Simulated Media Asset' : 'Image Asset'}
                    </label>
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-zinc-300 hover:border-violet-500/50 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{selectedFileName ? selectedFileName : 'Pick Local File (Mock)'}</span>
                      <input
                        type="file"
                        accept={postType === 'video' ? 'video/*,image/*' : 'image/*'}
                        onChange={handleLocalFileMock}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {PRESET_THUMBNAILS.map((thumb) => (
                      <button
                        key={thumb.url}
                        type="button"
                        onClick={() => setThumbnailUrl(thumb.url)}
                        className={`relative overflow-hidden rounded-xl border text-left cursor-pointer ${
                          thumbnailUrl === thumb.url
                            ? 'border-violet-500 ring-2 ring-violet-500/30'
                            : 'border-[var(--border-subtle)] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <MediaImage
                          src={thumb.url}
                          alt={thumb.label}
                          className="aspect-video w-full object-cover"
                        />
                        <span className="block bg-black/75 px-2 py-1 text-[10px] font-medium text-zinc-200">
                          {thumb.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Hashtags
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Hash className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                      <input
                        type="text"
                        value={hashtagInput}
                        onChange={(e) => setHashtagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddHashtag();
                          }
                        }}
                        placeholder="Add tag & press Enter"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-8 pr-3 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddHashtag}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs font-medium text-zinc-200 hover:bg-white/5 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs text-sky-300"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => setHashtags((prev) => prev.filter((t) => t !== tag))}
                          className="hover:text-white cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      Visibility
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'public' as const, label: 'Public', icon: Globe },
                        { id: 'followers' as const, label: 'Followers', icon: Users },
                        { id: 'private' as const, label: 'Private', icon: Lock },
                      ].map((v) => {
                        const VIcon = v.icon;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setVisibility(v.id)}
                            className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[11px] font-medium cursor-pointer ${
                              visibility === v.id
                                ? 'border-violet-500 bg-violet-500/15 text-white'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-zinc-400'
                            }`}
                          >
                            <VIcon className="h-3 w-3" />
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {tab === 'compose' && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPreview((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? 'Edit' : 'Preview'}
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Save Draft
              </button>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={!caption.trim() && !title.trim()}
              className="inline-flex items-center gap-2 rounded-xl scrollify-gradient px-5 py-2 text-xs font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-40 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Simulate Publish
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
