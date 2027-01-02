import type { GroupingAnswer } from '../wire/models/grouping'
import type { GroupPhotoView, GroupView, PostsView } from '../wire/models/posts-view'
import type { PublishedPostView } from '../wire/models/published-post-view'
import type { QueueView } from '../wire/models/queue-view'

export function aPhotoView(fields: Partial<GroupPhotoView> = {}): GroupPhotoView {
  return {
    assetId: 'photo-1',
    fileName: 'IMG_0001.jpg',
    otherTags: [],
    altText: '',
    preparedKey: 'key-1',
    earlierPosts: [],
    isSuggested: false,
    ...fields,
  }
}

/** In order and never sent, unless a test gives it a problem. */
export function aGroupView(fields: Partial<GroupView> = {}): GroupView {
  return {
    postId: 12,
    name: '2026-12/trams',
    tagName: 'cullgull/2026-12/trams',
    title: null,
    caption: 'Trams at night',
    photos: [aPhotoView()],
    videoCount: 0,
    delivery: null,
    suggestion: null,
    ...fields,
  }
}

/** Running and empty, with no posting times, unless a test gives it some. */
export function aQueueView(fields: Partial<QueueView> = {}): QueueView {
  return {
    postIds: [],
    dates: [],
    times: null,
    pausedBy: null,
    removals: [],
    turn: null,
    ...fields,
  }
}

/** No account yet, unless a test gives it limits. */
export function aPostsView(fields: Partial<PostsView> = {}): PostsView {
  return {
    album: null,
    readAt: null,
    limits: null,
    groups: [],
    loosePhotos: [],
    publishedPhotos: [],
    strayTags: [],
    tagPattern: {
      shape: 'cullgull/{year}-{month}/{title}',
      example: 'cullgull/2026-12/lisbon-trams',
    },
    limitsWarning: null,
    history: [],
    mistral: { hasKey: true, isOn: true },
    queue: aQueueView(),
    ...fields,
  }
}

/** Of one photo, with no title and nothing left to post. */
export function aPublishedPostView(fields: Partial<PublishedPostView> = {}): PublishedPostView {
  return {
    postId: 12,
    name: '2026-12/trams',
    tagName: 'cullgull/2026-12/trams',
    title: null,
    caption: 'Trams at night',
    altTexts: ['A tram'],
    username: 'ada',
    server: 'pixelfed.example',
    link: 'https://pixelfed.example/p/ada/77',
    publishedAt: '2027-01-01T13:05:00.000Z',
    unpostedCount: 0,
    ...fields,
  }
}

/** Of a change to post 12 that changed no photo, unless a test names some. */
export function aGroupingAnswer(fields: Partial<GroupingAnswer> = {}): GroupingAnswer {
  return { view: aPostsView(), postId: 12, changedIds: [], problem: null, ...fields }
}
