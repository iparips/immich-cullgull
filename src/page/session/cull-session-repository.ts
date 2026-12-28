import { CullAlbum, CullState, PhotoMarks, type PhotoOrder } from '../../culling'
import type { AlbumContents } from '../../wire/models/album-contents'
import type { OtherAlbumsByPhoto } from '../../wire/models/other-albums'
import type { AlbumChange } from './albums/album-change'
import type { SessionContents } from './cull-session'
import { UndoHistory } from './undo/undo-history'

const NOTHING_READ_YET: SessionContents = {
  state: new CullState(new CullAlbum([], PhotoMarks.build(), new Set()), [], null),
  otherAlbums: null,
  hasOtherAlbumsFailed: false,
  changingAlbums: new Map(),
  hasUnsavedMarks: false,
  isTrashOn: false,
  hasMistralKey: false,
  isMoving: false,
  fullSizePixelBudget: 0,
  message: null,
  history: new UndoHistory(),
}

/** Holds the open album's session, and passes on a new copy of it after every change. */
export class CullSessionRepository {
  private contents = NOTHING_READ_YET
  private changesBeforeRead: readonly AlbumChange[] = []

  constructor(private readonly onChange: (contents: SessionContents) => void) {}

  get(): SessionContents {
    return this.contents
  }

  change(changes: Partial<SessionContents>): void {
    this.contents = { ...this.contents, ...changes }
    this.onChange(this.contents)
  }

  changeState(changeFn: (state: CullState) => CullState): void {
    this.change({ state: changeFn(this.contents.state) })
  }

  /** Keeps the order the photos are in, unless given another. */
  replaceAlbum(
    { photos, lookedAtIds, ...contents }: AlbumContents,
    order: PhotoOrder = this.contents.state.album.order,
  ): void {
    const { pickedIds, culledIds, toArchiveIds, ...settings } = contents
    const marks = PhotoMarks.build({ pickedIds, culledIds, toArchiveIds })
    const { state } = this.contents
    const album = new CullAlbum(photos, marks, new Set(lookedAtIds)).sortPhotos(order)
    this.change({ ...settings, state: state.replaceAlbum(album) })
  }

  /** Applies the changes made while these were being read. */
  setOtherAlbums(otherAlbums: OtherAlbumsByPhoto): void {
    const applyChange = (albums: OtherAlbumsByPhoto, change: AlbumChange) => change.applyTo(albums)
    this.change({ otherAlbums: this.changesBeforeRead.reduce(applyChange, otherAlbums) })
  }

  /** Shows once the other albums are read, if they are not yet. */
  applyAlbumChange(change: AlbumChange): void {
    const { otherAlbums } = this.contents
    if (otherAlbums) this.change({ otherAlbums: change.applyTo(otherAlbums) })
    else this.changesBeforeRead = [...this.changesBeforeRead, change]
  }

  startAlbum(albumId: string, kind: 'adding' | 'removing'): void {
    const changingAlbums = new Map([...this.contents.changingAlbums, [albumId, kind]])
    this.change({ changingAlbums, message: null })
  }

  finishAlbum(albumId: string): void {
    const others = [...this.contents.changingAlbums].filter(([id]) => id !== albumId)
    this.change({ changingAlbums: new Map(others) })
  }

  addToMessage(text: string): void {
    this.change({ message: [this.contents.message, text].filter(Boolean).join(' ') })
  }
}
