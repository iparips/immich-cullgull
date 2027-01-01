import type { GroupPhotoView, GroupView } from '../wire/models/posts-view'

export function aPhotoView(fields: Partial<GroupPhotoView> = {}): GroupPhotoView {
  return {
    assetId: 'photo-1',
    fileName: 'IMG_0001.jpg',
    otherTags: [],
    altText: '',
    preparedKey: 'key-1',
    ...fields,
  }
}

/** In order, unless a test gives it a problem. */
export function aGroupView(fields: Partial<GroupView> = {}): GroupView {
  return {
    postId: 12,
    name: '2026-12/trams',
    tagName: 'cullgull/2026-12/trams',
    caption: 'Trams at night',
    photos: [aPhotoView()],
    videoCount: 0,
    ...fields,
  }
}
