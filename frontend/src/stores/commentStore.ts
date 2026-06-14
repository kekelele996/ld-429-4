import { create } from 'zustand';
import type { Comment } from '../types';
import { comments as mockComments } from '../api/mockGallery';

interface CommentState {
  comments: Comment[];
  addComment: (artworkId: string, content: string, visitorName: string) => void;
  getCommentsByArtwork: (artworkId: string) => Comment[];
  getCommentCountByArtwork: (artworkId: string) => number;
}

const generateId = () => `comment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useCommentStore = create<CommentState>((set, get) => ({
  comments: mockComments,
  addComment: (artworkId, content, visitorName) =>
    set((state) => ({
      comments: [
        ...state.comments,
        {
          id: generateId(),
          artworkId,
          visitorId: `visitor-${Math.random().toString(36).slice(2, 8)}`,
          visitorName: visitorName || '匿名观众',
          content,
          createdAt: new Date().toISOString(),
        },
      ],
    })),
  getCommentsByArtwork: (artworkId) =>
    get()
      .comments.filter((comment) => comment.artworkId === artworkId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  getCommentCountByArtwork: (artworkId) =>
    get().comments.filter((comment) => comment.artworkId === artworkId).length,
}));
