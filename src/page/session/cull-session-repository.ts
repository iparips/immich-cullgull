import { CullAlbum, CullState } from '../../culling'
import type { AlbumContents } from '../../wire/models/album-contents'
import type { SessionContents } from './cull-session'

const NOTHING_READ_YET: SessionContents = {
  state: new CullState(new CullAlbum([], new Set(), new Set(), new Set()), [], null),
  otherAlbumNames: null,
  hasUnsavedMarks: false,
  isTrashOn: false,
  isTrashing: false,
  fullSizePixelBudget: 0,
  message: null,
  trashedIds: [],
}

/** Holds the open album's session, and passes on a new copy of it after every change. */
export class CullSessionRepository {
  private contents = NOTHING_READ_YET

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

  replaceAlbum({ photos, pickedIds, culledIds, lookedAtIds, ...settings }: AlbumContents): void {
    const album = new CullAlbum(
      photos,
      new Set(pickedIds),
      new Set(lookedAtIds),
      new Set(culledIds),
    )
    this.change({ ...settings, state: this.contents.state.replaceAlbum(album) })
  }

  addToMessage(text: string): void {
    this.change({ message: [this.contents.message, text].filter(Boolean).join(' ') })
  }
}
