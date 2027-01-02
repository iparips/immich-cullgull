import { CullAlbum, CullState, PhotoMarks, type PhotoOrder } from '../../rules'
import type { AlbumContents } from '../../wire/models/album-contents'
import type { OtherAlbumsByPhoto } from '../../wire/models/other-albums'
import type { AlbumChange } from './albums/album-change'
import { CropRepository } from './crops/crop-repository'
import { ReplacedPhotos } from './crops/replaced-photos'
import type { SessionContents } from './cull-session'
import type { GroupRepository } from './group-repository'
import { UndoHistory } from './undo/undo-history'

const NOTHING_READ_YET: SessionContents = {
  state: new CullState(new CullAlbum([], PhotoMarks.build(), new Set()), [], null),
  isAlbumRead: false,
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
  replacedPhotos: new ReplacedPhotos(),
  earlierCrops: new Map(),
}

const GROUPS_NOT_KEPT = 'The groups could not be kept in this browser, so a reload will lose them.'

/**
 * Holds the open album's session, and passes on a new copy of it after every change. Keeps its
 * groups in the browser.
 *
 * Externals:
 * - Browser localStorage: reads, writes
 */
export class CullSessionRepository {
  private contents = NOTHING_READ_YET
  private changesBeforeRead: readonly AlbumChange[] = []

  constructor(
    private readonly onChange: (contents: SessionContents) => void,
    private readonly groupRepository: GroupRepository,
  ) {}

  get(): SessionContents {
    return this.contents
  }

  change(changes: Partial<SessionContents>): void {
    this.contents = { ...this.contents, ...changes }
    if (changes.state && !this.saveGroups()) this.contents = this.addGroupsNotKept()
    this.onChange(this.contents)
  }

  changeState(changeFn: (state: CullState) => CullState): void {
    this.change({ state: changeFn(this.contents.state) })
  }

  /** Shows an album just read, with the groups and crops kept in the browser. */
  openAlbum(contents: AlbumContents, order: PhotoOrder): void {
    const { album, settings } = CullSessionRepository.splitContents(contents)
    const kept = new CullState(album, this.groupRepository.read(), null)
    // Drops the photos that have gone since from the groups.
    const state = kept.replaceAlbum(album).sortPhotos(order)
    const earlierCrops = new CropRepository().read()
    this.change({ ...settings, isAlbumRead: true, state, earlierCrops })
  }

  /** Keeps the order the photos are in. */
  replaceAlbum(contents: AlbumContents): void {
    const { album, settings } = CullSessionRepository.splitContents(contents)
    const { state } = this.contents
    this.change({ ...settings, state: state.replaceAlbum(album.sortPhotos(state.album.order)) })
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
    this.change({ message: this.buildMessageWith(text) })
  }

  /** False when the browser refuses. An album not read has none to save, so those kept stay. */
  private saveGroups(): boolean {
    const { state, isAlbumRead } = this.contents
    return !isAlbumRead || this.groupRepository.save(state.groups)
  }

  private addGroupsNotKept(): SessionContents {
    if (this.contents.message?.includes(GROUPS_NOT_KEPT)) return this.contents
    return { ...this.contents, message: this.buildMessageWith(GROUPS_NOT_KEPT) }
  }

  private buildMessageWith(text: string): string {
    return [this.contents.message, text].filter(Boolean).join(' ')
  }

  private static splitContents({ photos, lookedAtIds, ...contents }: AlbumContents) {
    const { pickedIds, culledIds, ...settings } = contents
    const marks = PhotoMarks.build({ pickedIds, culledIds })
    return { album: new CullAlbum(photos, marks, new Set(lookedAtIds)), settings }
  }
}
