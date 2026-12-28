import type { AddableAlbum } from '../wire/models/album-adds/addable-albums'

export function anAddableAlbum(fields: Partial<AddableAlbum> = {}): AddableAlbum {
  return {
    id: 'album-2',
    name: 'Beach',
    photoCount: 3,
    createdAt: '2026-05-01T10:00:00.000Z',
    updatedAt: '2026-05-01T10:00:00.000Z',
    ...fields,
  }
}
