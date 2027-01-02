import type { Photo } from '../../../../shared/wire/models/photo'
import type { ToggledMark } from '../../../wire/models/photo-mark'
import type { CullSession } from '../../session/cull-session'
import { GroupOpener } from '../group-opener'
import type { MoveAction } from '../move-actions/move-action'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import { CullShortcuts } from '../shortcuts/cull-shortcuts'
import { Shortcut } from '../../../../shared/keyboard'
import { UndoShortcut } from '../shortcuts/undo-shortcut'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../shortcuts/zoom-shortcuts'

export interface PhotoScreens {
  onShow: (photoId: string) => void
  onCompare: (groupId: string) => void
  onClose: () => void
  onCrop: () => void
}

export interface ListedPhoto {
  photo: Photo
  /** The photos the arrows move through, this one included. */
  listed: readonly Photo[]
}

/**
 * Does what each key and button asks for while one photo fills the window.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
export class PhotoActions {
  readonly groupIndex: number | null
  readonly previous: Photo | undefined
  readonly next: Photo | undefined
  readonly position: string
  readonly archive: MoveAction
  /** False for a video. */
  readonly canCrop: boolean
  private readonly photoId: string

  constructor(
    private readonly session: CullSession,
    { photo, listed }: ListedPhoto,
    private readonly controls: ViewportControls,
    private readonly screens: PhotoScreens,
  ) {
    const index = listed.indexOf(photo)
    this.photoId = photo.id
    this.previous = listed[index - 1]
    this.next = listed[index + 1]
    this.position = `${index + 1} of ${listed.length}`
    this.canCrop = !photo.isVideo
    this.groupIndex = session.state.findGroupIndex(photo.id)
    this.archive = new MoveActionFactory(session).buildArchivePhoto(
      photo.id,
      () => void session.archivePhotos([photo.id]),
    )
  }

  crop(): void {
    this.screens.onCrop()
  }

  show(photo: Photo | undefined): void {
    if (photo) this.screens.onShow(photo.id)
  }

  close(): void {
    this.screens.onClose()
  }

  viewGroup(): void {
    GroupOpener.open(this.session, this.groupIndex, this.screens.onCompare)
  }

  toggleMark(mark: ToggledMark): void {
    void this.session.toggleMark(this.photoId, mark)
  }

  toggleFavourite(): void {
    void this.session.toggleFavourite(this.photoId)
  }

  buildShortcuts(): readonly Shortcut[] {
    const openGroup = new Shortcut('Open its group', { Enter: () => this.viewGroup() })
    return [
      new Shortcut('Previous or next photo', {
        ArrowLeft: () => this.show(this.previous),
        ArrowRight: () => this.show(this.next),
      }),
      ...this.buildMarkShortcuts(),
      UndoShortcut.build(this.session),
      ...(this.groupIndex === null ? [] : [openGroup]),
      ...ZoomShortcuts.build(this.controls),
      new Shortcut('Back to the grid', { Escape: () => this.close() }),
    ]
  }

  private buildMarkShortcuts(): readonly Shortcut[] {
    return [
      new Shortcut('Pick or unpick', { p: () => this.toggleMark('picked') }),
      ...CullShortcuts.build(this.session, [this.photoId], {
        cull: 'Cull',
        takeOff: 'Take the pick or cull off',
      }),
      new Shortcut('Make a favourite, or undo it', { f: () => this.toggleFavourite() }),
      new Shortcut('Archive', { 'Shift+A': () => this.archive.run() }),
      ...(this.canCrop ? [new Shortcut('Crop', { r: () => this.crop() })] : []),
    ]
  }
}
