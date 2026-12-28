import type { NamedAlbum } from './album-summary'

/** By photo ID. A photo in no other album may be left out. */
export type OtherAlbumsByPhoto = Record<string, readonly NamedAlbum[]>
