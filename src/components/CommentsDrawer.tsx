import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Heart, Send, X } from 'lucide-react';
import { useScrollify } from '../context/ScrollifyContext';
import { MediaImage } from './MediaImage';

export function CommentsDrawer() {
  const {
    activeCommentsPostId,
    setActiveCommentsPostId,
    posts,
    getCreator,
    getCommentsForPost,
    addComment,
    currentUser,
  } = useScrollify();

  const [text, setText] = useState('');

  if (!activeCommentsPostId) return null;

  const post = posts.find((p) => p.id === activeCommentsPostId);
  const postComments = getCommentsForPost(activeCommentsPostId);
  const postAuthor = post ? getCreator(post.creatorId) : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(activeCommentsPostId, text);
    setText('');
  };

  return (
    <div
      onClick={() => setActiveCommentsPostId(null)}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-up flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl liquid-glass-strong"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Comments ({post?.commentsCount ?? postComments.length})
            </h3>
            {postAuthor && (
              <p className="text-xs text-[var(--text-muted)] truncate max-w-xs">
                {post?.title || post?.caption}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setActiveCommentsPostId(null)}
            className="pressable rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close comments"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {postComments.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              No comments yet. Start the conversation below.
            </div>
          ) : (
            postComments.map((comment) => {
              const author = getCreator(comment.authorId);
              if (!author) return null;
              return (
                <div key={comment.id} className="space-y-3 animate-bubble-in">
                  <div className="flex gap-3">
                    <Link
                      to={`/profile/${author.username}`}
                      onClick={() => setActiveCommentsPostId(null)}
                      className="shrink-0"
                    >
                      <MediaImage
                        src={author.avatar}
                        alt={author.displayName}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {author.displayName}
                        </span>
                        {author.verified && <CheckCircle2 className="h-3 w-3 text-[var(--accent-blue)]" />}
                        <span className="text-[11px] text-[var(--text-muted)]">{comment.timestamp}</span>
                      </div>
                      <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {comment.text}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono-num inline-flex items-center gap-1">
                          <Heart className="h-3 w-3" /> {comment.likesCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {comment.replies && comment.replies.length > 0 && (
                    <div className="ml-11 space-y-2.5 border-l border-[var(--border-subtle)] pl-3">
                      {comment.replies.map((reply) => {
                        const rAuthor = getCreator(reply.authorId);
                        if (!rAuthor) return null;
                        return (
                          <div key={reply.id} className="flex gap-2.5">
                            <MediaImage
                              src={rAuthor.avatar}
                              alt={rAuthor.displayName}
                              className="h-6 w-6 rounded-full object-cover shrink-0"
                            />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-[var(--text-primary)]">
                                  {rAuthor.displayName}
                                </span>
                                <span className="text-[11px] text-[var(--text-muted)]">
                                  {reply.timestamp}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                                {reply.text}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3"
        >
          <MediaImage
            src={currentUser.avatar}
            alt={currentUser.displayName}
            className="h-8 w-8 rounded-full object-cover shrink-0"
          />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="pressable inline-flex items-center justify-center rounded-xl scrollify-gradient px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
