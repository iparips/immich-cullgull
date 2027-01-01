/** A request the Posts page may make, but not now. */
export class PostingRefusal extends Error {
  static notHere(): PostingRefusal {
    return new PostingRefusal('This photo or group is no longer here. Reload the page.')
  }
}
