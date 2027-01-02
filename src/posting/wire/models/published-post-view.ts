export interface PublishedPostView {
  postId: number
  /** Such as 2026-12/lisbon-trams. */
  name: string
  /** Such as cullgull/2026-12/lisbon-trams. */
  tagName: string
  /** Null when the post shows its name instead. */
  title: string | null
  /** As sent, like the alt texts. */
  caption: string
  /** One for each photo, in order. */
  altTexts: readonly string[]
  username: string
  /** A host, such as pixelfed.example. */
  server: string
  link: string
  /** An ISO time. */
  publishedAt: string
  /** Photos with its tag that no post has sent, and that are in no other group. */
  unpostedCount: number
}
