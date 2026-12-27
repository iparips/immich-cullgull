export interface TrashRequest {
  photoIds: string[]
  /** The picks the page believes are being kept. */
  keeperIds: string[]
}
