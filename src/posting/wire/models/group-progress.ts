/** A group whose text Mistral is writing, with every text awaited, as awaitedCount of its view. */
export interface GroupProgress {
  postId: number
  awaitedCount: number
}
