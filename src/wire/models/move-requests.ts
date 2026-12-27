export interface MarksRequest {
  trashIds: string[]
  /** The picks the page believes are being kept. Without any, only culled photos are trashed. */
  keeperIds: string[]
}
