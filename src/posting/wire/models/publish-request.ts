/** What was on the screen when the user confirmed. */
export interface PublishRequest {
  username: string
  /** A host, such as pixelfed.example. */
  server: string
  caption: string
  /** Those that go, in order. */
  photos: readonly { assetId: string; altText: string; preparedKey: string }[]
}
