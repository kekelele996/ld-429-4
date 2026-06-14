import { useMemo } from 'react';
import { useArtworkStore } from '../stores/artworkStore';
import { useCommentStore } from '../stores/commentStore';
import { useVisitorStore } from '../stores/visitorStore';
import { VisitorStatus } from '../types/enums';

export function Analytics() {
  const artworks = useArtworkStore((state) => state.artworks);
  const visitors = useVisitorStore((state) => state.visitors);
  const comments = useCommentStore((state) => state.comments);
  const getCommentCountByArtwork = useCommentStore((state) => state.getCommentCountByArtwork);
  const getCommentsByArtwork = useCommentStore((state) => state.getCommentsByArtwork);

  const ranked = useMemo(
    () =>
      artworks
        .map((artwork) => ({
          artwork,
          views: visitors.filter((visitor) => visitor.viewedArtworkIds.includes(artwork.id)).length,
        }))
        .sort((a, b) => b.views - a.views),
    [artworks, visitors],
  );

  const mostDiscussed = useMemo(
    () =>
      artworks
        .map((artwork) => ({
          artwork,
          commentCount: getCommentCountByArtwork(artwork.id),
          latestComment: getCommentsByArtwork(artwork.id)[0],
        }))
        .sort((a, b) => b.commentCount - a.commentCount),
    [artworks, getCommentCountByArtwork, getCommentsByArtwork],
  );

  const activeVisitors = visitors.filter((visitor) => visitor.onlineStatus === VisitorStatus.InGallery).length;
  const totalComments = comments.length;

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-4">
        <div className="panel p-5">
          <p className="text-sm text-[var(--color-muted)]">在线参观</p>
          <p className="mt-2 text-5xl font-semibold">{activeVisitors}</p>
        </div>
        <div className="panel p-5">
          <p className="text-sm text-[var(--color-muted)]">总停留分钟</p>
          <p className="mt-2 text-5xl font-semibold">{Math.round(visitors.reduce((sum, item) => sum + item.staySeconds, 0) / 60)}</p>
        </div>
        <div className="panel p-5">
          <p className="text-sm text-[var(--color-muted)]">覆盖作品</p>
          <p className="mt-2 text-5xl font-semibold">{new Set(visitors.flatMap((item) => item.viewedArtworkIds)).size}</p>
        </div>
        <div className="panel p-5">
          <p className="text-sm text-[var(--color-muted)]">观众留言</p>
          <p className="mt-2 text-5xl font-semibold">{totalComments}</p>
        </div>
      </div>
      <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="panel p-5">
          <h2 className="text-2xl font-semibold">最受欢迎作品</h2>
          <div className="mt-5 space-y-3">
            {ranked.map(({ artwork, views }) => (
              <div key={artwork.id} className="grid grid-cols-[1fr_auto] border-b border-[var(--color-line)] pb-3">
                <span>{artwork.title}</span>
                <span className="text-[var(--color-accent)]">{views} views</span>
              </div>
            ))}
          </div>
        </div>
        <div className="panel p-5">
          <h2 className="text-2xl font-semibold">讨论最多作品</h2>
          <div className="mt-5 space-y-3">
            {mostDiscussed.map(({ artwork, commentCount, latestComment }, index) => (
              <div key={artwork.id} className="border-b border-[var(--color-line)] pb-3 last:border-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-accent)] text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span className="font-medium">{artwork.title}</span>
                  </div>
                  <span className="text-[var(--color-accent)]">{commentCount} 条留言</span>
                </div>
                {latestComment && (
                  <div className="mt-2 rounded bg-[var(--color-panel)] p-2 text-sm">
                    <p className="text-xs text-[var(--color-muted)]">
                      <span className="font-medium text-[var(--color-accent)]">{latestComment.visitorName}</span> · 最新留言
                    </p>
                    <p className="mt-1 text-sm truncate">&ldquo;{latestComment.content}&rdquo;</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mt-6">
        <div className="panel p-5">
          <h2 className="text-2xl font-semibold">路线回放</h2>
          <div className="mt-5 space-y-3">
            {visitors.map((visitor) => (
              <div key={visitor.visitorId} className="border border-[var(--color-line)] p-3 text-sm">
                <p className="font-semibold">{visitor.visitorId}</p>
                <p className="mt-1 text-[var(--color-muted)]">{visitor.viewedArtworkIds.join(' -> ') || '尚未浏览作品'}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
