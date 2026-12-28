export interface MarksRequest {
  trashIds: string[]
  archiveIds: string[]
  /** The picks the page believes are being kept, if any. */
  keeperIds: string[]
  /** Whether trashIds may hold photos with no mark. Otherwise only the culled are trashed. */
  trashesUnpicked: boolean
}

/** What the last press moved, and the marks that archiving removed. */
export interface UndoRequest {
  trashedIds: readonly string[]
  archivedIds: readonly string[]
  culledIds: readonly string[]
  toArchiveIds: readonly string[]
}
