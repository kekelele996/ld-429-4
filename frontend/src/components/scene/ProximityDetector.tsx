import { useFrame, useThree } from '@react-three/fiber';
import { useArtworkStore } from '../../stores/artworkStore';
import type { Artwork } from '../../types';
import * as THREE from 'three';

const PROXIMITY_THRESHOLD = 4.5;

export function ProximityDetector({ artworks }: { artworks: Artwork[] }) {
  const { camera } = useThree();
  const setNearbyArtwork = useArtworkStore((state) => state.setNearbyArtwork);

  useFrame(() => {
    let closest: { id: string; distance: number } | null = null;

    for (const artwork of artworks) {
      const artworkPos = new THREE.Vector3(
        artwork.mountPosition.x,
        artwork.mountPosition.y,
        artwork.mountPosition.z,
      );
      const distance = camera.position.distanceTo(artworkPos);

      if (distance < PROXIMITY_THRESHOLD && (!closest || distance < closest.distance)) {
        closest = { id: artwork.id, distance };
      }
    }

    setNearbyArtwork(closest?.id);
  });

  return null;
}
