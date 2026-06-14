import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArtworkInfoCard } from '../components/common/ArtworkInfoCard';
import { GuideTooltip } from '../components/common/GuideTooltip';
import { MiniMap } from '../components/common/MiniMap';
import { GalleryScene } from '../components/scene/GalleryScene';
import { useFirstPersonController } from '../hooks/useFirstPersonController';
import { useGalleryScene } from '../hooks/useGalleryScene';
import { useVisitorTracking } from '../hooks/useVisitorTracking';
import { useArtworkStore } from '../stores/artworkStore';
import { useCommentStore } from '../stores/commentStore';
import { useGuideStore } from '../stores/guideStore';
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
  return date.toLocaleDateString('zh-CN');
}

function CommentPopup({ comment, artworkTitle, onClose }: { comment: Comment; artworkTitle: string; onClose: () => void }) {
  return (
    <div className="pointer-events-auto absolute bottom-6 left-1/2 max-w-md -translate-x-1/2 transform rounded-lg border border-white/30 bg-black/80 p-4 text-white shadow-2xl backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-yellow-300">💬</span>
          <span className="text-sm font-medium">{artworkTitle}</span>
          <span className="text-xs text-gray-400">· 最新留言</span>
        </div>
        <button onClick={onClose} className="text-xs text-gray-400 hover:text-white">
          ✕
        </button>
      </div>
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 flex-shrink-0 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-yellow-300">{comment.visitorName}</span>
            <span className="text-xs text-gray-400">{formatTime(comment.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-gray-100">{comment.content}</p>
        </div>
      </div>
    </div>
  );
}

export function GalleryWalk() {
  const { room, artworks } = useGalleryScene();
  const activeArtworkId = useArtworkStore((state) => state.activeArtworkId);
  const nearbyArtworkId = useArtworkStore((state) => state.nearbyArtworkId);
  const activeArtwork = useArtworkStore((state) => state.artworks.find((artwork) => artwork.id === activeArtworkId));
  const nearbyArtwork = useArtworkStore((state) => state.artworks.find((artwork) => artwork.id === nearbyArtworkId));
  const annotation = useGuideStore((state) => state.annotations.find((item) => item.artworkId === activeArtworkId));
  const getCommentsByArtwork = useCommentStore((state) => state.getCommentsByArtwork);
  const { hintVisible, velocity } = useFirstPersonController();
  const [showCommentPopup, setShowCommentPopup] = useState(false);
  const [dismissedArtworkId, setDismissedArtworkId] = useState<string | undefined>();

  useVisitorTracking(activeArtworkId);

  const latestComment = nearbyArtwork ? getCommentsByArtwork(nearbyArtwork.id)[0] : undefined;

  useEffect(() => {
    if (nearbyArtworkId && latestComment && nearbyArtworkId !== dismissedArtworkId) {
      setShowCommentPopup(true);
    } else {
      setShowCommentPopup(false);
    }
  }, [nearbyArtworkId, latestComment, dismissedArtworkId]);

  const handleDismiss = () => {
    setShowCommentPopup(false);
    setDismissedArtworkId(nearbyArtworkId);
  };

  useEffect(() => {
    if (!nearbyArtworkId) {
      setDismissedArtworkId(undefined);
    }
  }, [nearbyArtworkId]);

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <section className="relative min-h-[70vh] overflow-hidden border border-[var(--color-line)] bg-black">
        <GalleryScene />
        <div className="pointer-events-none absolute left-4 top-4 border border-white/30 bg-black/50 px-3 py-2 text-sm text-white">
          {hintVisible ? 'WASD / 方向键记录漫游意图，鼠标拖动画面观察展厅' : `移动向量 ${velocity.x}, ${velocity.z}`}
        </div>
        {showCommentPopup && latestComment && nearbyArtwork && (
          <CommentPopup comment={latestComment} artworkTitle={nearbyArtwork.title} onClose={handleDismiss} />
        )}
      </section>
      <aside className="space-y-4">
        {room && <MiniMap room={room} artworks={artworks} />}
        {activeArtwork ? <ArtworkInfoCard artwork={activeArtwork} /> : null}
        {annotation ? <GuideTooltip annotation={annotation} /> : null}
        <Link className="block border border-[var(--color-line)] p-4 text-center text-sm uppercase tracking-[0.2em] hover:bg-[var(--color-panel)]" to="/editor">
          Open room editor
        </Link>
      </aside>
    </div>
  );
}
