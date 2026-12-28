import { CullAlbum, CullState, PhotoMarks, type PhotoOrder } from '../../culling'
import type { AlbumContents } from '../../wire/models/album-contents'
import type { OtherAlbumNames } from '../../wire/models/other-album-names'
import { AddedAlbums } from './albums/added-albums'
import type { SessionContents } from './cull-session'
import { UndoHistory } from './undo/undo-history'

const NOTHING_READ_YET: SessionContents = {
  state: new CullState(new CullAlbum([], PhotoMarks.build(), new Set()), [], null),
  otherAlbumNames: null,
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
  private addedAlbums = new AddedAlbums()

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

  /** Keeps the names of albums added to while these were being read. */
  setOtherAlbumNames(names: OtherAlbumNames): void {
    this.change({ otherAlbumNames: this.addedAlbums.mergeInto(names) })
  }

  /** Shows once the names are read, if they are not yet. */
  addAlbumName(photoIds: readonly string[], name: string): void {
    this.addedAlbums = this.addedAlbums.add(photoIds, name)
    const { otherAlbumNames } = this.contents
    if (otherAlbumNames) this.setOtherAlbumNames(otherAlbumNames)
  }

  addToMessage(text: string): void {
    this.change({ message: [this.contents.message, text].filter(Boolean).join(' ') })
  }
}
