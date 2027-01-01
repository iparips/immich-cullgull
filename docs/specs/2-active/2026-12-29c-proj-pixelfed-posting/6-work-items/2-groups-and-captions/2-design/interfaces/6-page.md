---
created: 2027-01-01
updated: 2027-01-01
---

# Interfaces: Page

## Asking The Server

```typescript
export class PostsApi { // src/posting/page-api/posts-api.ts, new methods
  listAlbums(): Promise<AlbumSummary[]> {}
  readPosts(): Promise<PostsView> {}
  chooseAlbum(album: NamedAlbum): Promise<PostsView> {}
  refresh(): Promise<PostsView> {}
  saveCaption(postId: number, caption: string): Promise<void> {}
  saveAltText(postId: number, assetId: string, altText: string): Promise<void> {}
  static getPhotoUrl(preparedKey: string): string {}
  /** Asks for the picture again, and gives the server's message. Null when it now answers. */
  readPhotoFailure(preparedKey: string): Promise<string | null> {}
}
```

Both save methods set keepalive, so that a save started as the page closes still arrives.

## Times

```typescript
export class ZonedTimes { // src/posting/page/zoned-times.ts
  constructor(private readonly timeZone: string) {}
  /** In the browser's zone. */
  static buildForBrowser(): ZonedTimes {}
  /** Such as Fri 1 January 2027, 18:00 Europe/Paris (UTC+1). */
  writeMoment(isoTime: string): string {}
  /** Such as 3 August 2027 Europe/Paris. */
  writeDay(isoTime: string): string {}
}
```

Intl gives the offset as GMT+1, and as GMT alone at zero, so the name changes to UTC and a bare one gains +0. Its en-AU text puts "at" before the clock time, so the parts are joined by hand.

## Hooks And State

Under src/posting/page/hooks/:

```typescript
export type PageAddress = { page: 'groups' } | { page: 'group'; postId: number }
export function useAddress(): PageAddress {} // use-address.ts, follows hashchange
/** What this tab typed since it was loaded, by post and photo. */
export class TypedTexts { // typed-texts.ts
  static buildEmpty(): TypedTexts {}
  withCaption(postId: number, caption: string): TypedTexts {}
  withAltText(postId: number, assetId: string, altText: string): TypedTexts {}
  /** The view with the typed texts in place of the server's. */
  layOver(view: PostsView): PostsView {}
}
export interface Posts { // use-posts.ts
  /** With TypedTexts laid over it. Null until the server answers. */
  view: PostsView | null
  failure: string | null
  /** While an album is being chosen or read again. */
  isReading: boolean
  chooseAlbum: (album: NamedAlbum) => void
  refresh: () => void
  typeCaption: (postId: number, caption: string) => void
  typeAltText: (postId: number, assetId: string, altText: string) => void
}
export function usePosts(api: PostsApi): Posts {}
/** By name. The saved groups show without it. */
export function useAlbums(api: PostsApi): { albums: readonly AlbumSummary[]; failure: string | null } {} // use-albums.ts
export type SaveState = { kind: 'untouched' | 'waiting' | 'saved' } | { kind: 'failed'; reason: string }
/** Saves as 2-photos-and-text.md says. flush is for leaving the box. */
export function useSavedText(saveFn: (text: string) => Promise<void>): { save: (text: string) => void; flush: () => void; state: SaveState } {} // use-saved-text.ts
/** PhotoCard calls reportError when its picture does not load, since a browser gives no reason. */
export function usePhotoFailure(api: PostsApi, preparedKey: string): { failure: string | null; reportError: () => void } {} // use-photo-failure.ts
```

## Views

| Component  | File under src/posting/page/views | Shows                                                                   |
|------------|-----------------------------------|-------------------------------------------------------------------------|
| PageBar    | page-bar.tsx                      | A link to each page, the current one marked with aria-current           |
| GroupsPage | group-pages/groups-page.tsx       | AlbumBar, the messages under it, and GroupList                          |
| AlbumBar   | group-pages/album-bar.tsx         | The album box, "Refresh" and the time of the last read                  |
| GroupList  | group-pages/group-list.tsx        | A row for each group                                                    |
| GroupPage  | group-pages/group-page.tsx        | One group: its heading, its problems, each PhotoCard and the CaptionBox |
| PhotoCard  | group-pages/photo-card.tsx        | The picture, its number, its alt text, and whether it will not be sent  |
| CaptionBox | group-pages/caption-box.tsx       | The caption, its count, its save state, and the warning on HTML         |

These change:

```typescript
export function App(props: { api: PostsApi; onApprove: () => void; times: ZonedTimes }): ReactNode {} // gains times
export function ConnectionPanel(props: { connection: Connection; times: ZonedTimes; bar: ReactNode }): ReactNode {} // gains times and bar
interface AccountSummaryProps { times: ZonedTimes } // new, in place of the DAY constant
```

- The folder is group-pages, not groups, since ESLint takes a path with groups/ in it for the package src/posting/groups.
- App (Posting) is made in src/posting/page/main.tsx, which passes ZonedTimes.buildForBrowser, and in app.test.tsx.
- App gives ConnectionPanel (Posting) the PageBar once PostsView.limits is there, and shows the page the address names under it. Before that it shows neither, as today.
- CaptionBox and PhotoCard are keyed by post and photo, so that no save state passes from one group to another.
