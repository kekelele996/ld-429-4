import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArtworkInfoCard } from '../components/common/ArtworkInfoCard';
import { GuideTooltip } from '../components/common/GuideTooltip';
import { EmptyState } from '../components/common/EmptyState';
import { useArtworkStore } from '../stores/artworkStore';
import { useCommentStore } from '../stores/commentStore';
import { useGuideStore } from '../stores/guideStore';
import { useVisitorTracking } from '../hooks/useVisitorTracking';
import type { Comment } from '../types';

function formatTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins} 分钟前`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} 小时前`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} 天前`;
  return date.toLocaleDateString('zh-CN');
}

function CommentItem({ comment }: { comment: Comment }) {
  return (
    <div className="border-b border-[var(--color-line)] py-3 last:border-0">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[var(--color-accent)]">{comment.visitorName}</span>
        <span className="text-[var(--color-muted)]">{formatTime(comment.createdAt)}</span>
      </div>
      <p className="mt-1 text-sm leading-relaxed">{comment.content}</p>
    </div>
  );
}

export function ArtworkDetail() {
  const { id } = useParams();
  const [scale, setScale] = useState(1);
  const [commentContent, setCommentContent] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const artworks = useArtworkStore((state) => state.artworks);
  const annotations = useGuideStore((state) => state.annotations);
  const addComment = useCommentStore((state) => state.addComment);
  const getCommentsByArtwork = useCommentStore((state) => state.getCommentsByArtwork);
  const artwork = useMemo(() => artworks.find((item) => item.id === id), [artworks, id]);
  const comments = useMemo(() => (artwork ? getCommentsByArtwork(artwork.id) : []), [artwork, getCommentsByArtwork]);
  useVisitorTracking(artwork?.id);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!artwork || !commentContent.trim()) return;
    addComment(artwork.id, commentContent.trim(), visitorName.trim());
    setCommentContent('');
  };

  if (!artwork) {
    return <EmptyState title="未找到作品" description="当前作品可能已经移出展览，返回展览列表继续浏览。" />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="panel overflow-hidden p-4">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-4xl font-semibold">{artwork.title}</h1>
            <label className="text-sm text-[var(--color-muted)]">
              缩放
              <input className="ml-3 align-middle" type="range" min="0.8" max="1.8" step="0.1" value={scale} onChange={(event) => setScale(Number(event.target.value))} />
            </label>
          </div>
          <div className="grid min-h-[58vh] place-items-center overflow-auto bg-[#211f1a] p-8">
            <img
              src={artwork.imageUrl}
              alt={artwork.title}
              className="max-h-[70vh] max-w-full border-[10px] border-[#f4efe6] object-contain shadow-2xl transition-transform"
              style={{ transform: `scale(${scale})` }}
            />
          </div>
        </section>
        <section className="panel p-5">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
            <span>观众留言</span>
            <span className="text-sm font-normal text-[var(--color-muted)]">({comments.length})</span>
          </h2>
          <form onSubmit={handleSubmit} className="mb-6 space-y-3">
            <div className="grid gap-3 md:grid-cols-[180px_1fr]">
              <input
                type="text"
                placeholder="你的昵称（选填）"
                value={visitorName}
                onChange={(event) => setVisitorName(event.target.value)}
                className="border border-[var(--color-line)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                maxLength={20}
              />
              <input
                type="text"
                placeholder="写下你的简短观感..."
                value={commentContent}
                onChange={(event) => setCommentContent(event.target.value)}
                className="border border-[var(--color-line)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
                maxLength={140}
                required
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--color-muted)]">{commentContent.length}/140</span>
              <button
                type="submit"
                disabled={!commentContent.trim()}
                className="border border-[var(--color-accent)] bg-[var(--color-accent)] px-4 py-1.5 text-sm text-white transition-colors hover:bg-transparent hover:text-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                发表留言
              </button>
            </div>
          </form>
          <div className="max-h-[400px] overflow-y-auto">
            {comments.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--color-muted)]">还没有留言，来写下第一条观感吧～</p>
            ) : (
              comments.map((comment) => <CommentItem key={comment.id} comment={comment} />)
            )}
          </div>
        </section>
      </div>
      <aside className="space-y-4">
        <ArtworkInfoCard artwork={artwork} />
        {annotations
          .filter((annotation) => annotation.artworkId === artwork.id)
          .map((annotation) => (
            <GuideTooltip key={annotation.id} annotation={annotation} />
          ))}
      </aside>
    </div>
  );
}
