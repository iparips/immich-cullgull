export interface MarksRequest {
  trashIds: string[]
  archiveIds: string[]
  /** The picks the page believes are being kept. Without any, only culled photos are trashed. */
  keeperIds: string[]
}

/** What the last press moved, and the marks that archiving removed. */
export interface UndoRequest {
  trashedIds: readonly string[]
  archivedIds: readonly string[]
  culledIds: readonly string[]
  toArchiveIds: readonly string[]
}
