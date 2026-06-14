import Dexie, { type EntityTable } from 'dexie';
import type { Artwork, Comment, Exhibition, GalleryRoom, GuideAnnotation, VisitorLog } from '../types';

export class GalleryDatabase extends Dexie {
  rooms!: EntityTable<GalleryRoom, 'id'>;
  artworks!: EntityTable<Artwork, 'id'>;
  comments!: EntityTable<Comment, 'id'>;
  exhibitions!: EntityTable<Exhibition, 'id'>;
  annotations!: EntityTable<GuideAnnotation, 'id'>;
  visitors!: EntityTable<VisitorLog, 'visitorId'>;

  constructor() {
    super('virtual-gallery-tour');
    this.version(1).stores({
      rooms: 'id, roomType',
      artworks: 'id, roomId, artistName',
      comments: 'id, artworkId, createdAt',
      exhibitions: 'id, status',
      annotations: 'id, artworkId',
      visitors: 'visitorId, currentRoomId, onlineStatus',
    });
  }
}

export const db = new GalleryDatabase();
