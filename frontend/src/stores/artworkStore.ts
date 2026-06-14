import { create } from 'zustand';
import type { Artwork } from '../types';
import { artworks } from '../api/mockGallery';

interface ArtworkState {
  artworks: Artwork[];
  activeArtworkId?: string;
  nearbyArtworkId?: string;
  setActiveArtwork: (artworkId?: string) => void;
  setNearbyArtwork: (artworkId?: string) => void;
  moveArtwork: (artworkId: string, roomId: string) => void;
}

export const useArtworkStore = create<ArtworkState>((set) => ({
  artworks,
  activeArtworkId: artworks[0]?.id,
  nearbyArtworkId: undefined,
  setActiveArtwork: (artworkId) => set({ activeArtworkId: artworkId }),
  setNearbyArtwork: (artworkId) => set({ nearbyArtworkId: artworkId }),
  moveArtwork: (artworkId, roomId) =>
    set((state) => ({
      artworks: state.artworks.map((artwork) => (artwork.id === artworkId ? { ...artwork, roomId } : artwork)),
    })),
}));
