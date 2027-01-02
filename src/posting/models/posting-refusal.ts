/** A request the Posts page may make, but not now. */
export class PostingRefusal extends Error {
  static notHere(): PostingRefusal {
    return new PostingRefusal('This photo or group is no longer here. Reload the page.')
  }

  /** For a post that is publishing, unknown or published. */
  static locked(): PostingRefusal {
    return new PostingRefusal('This post can no longer be changed here.')
  }
}
