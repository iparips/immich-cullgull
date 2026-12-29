import type { Photo } from '../wire/models/photo'

export function aPhoto(fields: Partial<Photo> = {}): Photo {
  return {
    id: 'photo-1',
    fileName: 'IMG_0001.jpg',
    takenAt: '2026-05-01T10:00:00.000Z',
    width: 4000,
    height: 3000,
    fileSizeBytes: null,
    hasCameraDetails: true,
    thumbhash: null,
    isVideo: false,
    isEdited: false,
    isFavourite: false,
    pictureVersion: null,
    ...fields,
  }
}
