import type { Photo } from '../../../wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import { CullShortcuts } from '../shortcuts/cull-shortcuts'
import type { Shortcuts } from '../shortcuts/use-shortcuts'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../shortcuts/zoom-shortcuts'

export interface PhotoScreens {
  onShow: (photoId: string) => void
  onCompare: (groupIds: readonly string[]) => void
  onClose: () => void
}

export interface ListedPhoto {
  photo: Photo
  /** The photos the arrows move through, this one included. */
  listed: readonly Photo[]
}

/** What each key and button does while one photo fills the window. */
export class PhotoActions {
  readonly groupIndex: number | null
  readonly previous: Photo | undefined
  readonly next: Photo | undefined
  readonly position: string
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
    this.groupIndex = session.state.findGroupIndex(photo.id)
  }

  show(photo: Photo | undefined): void {
    if (photo) this.screens.onShow(photo.id)
  }

  close(): void {
    this.screens.onClose()
  }

  viewGroup(): void {
    const { groupIndex, session } = this
    if (groupIndex === null || session.isMoving) return
    session.update((state) => state.selectGroup(groupIndex))
    this.screens.onCompare(session.state.groups[groupIndex].photoIds)
  }

  togglePick(): void {
    void this.session.toggleMark(this.photoId, 'picked')
  }

  toggleCull(): void {
    void this.session.toggleMark(this.photoId, 'culled')
  }

  toggleArchive(): void {
    void this.session.toggleMark(this.photoId, 'to-archive')
  }

  buildShortcuts(): Shortcuts {
    return {
      ...ZoomShortcuts.build(this.controls),
      ArrowLeft: () => this.show(this.previous),
      ArrowRight: () => this.show(this.next),
      Enter: () => this.viewGroup(),
      p: () => this.togglePick(),
      ...CullShortcuts.build(this.session, [this.photoId]),
      'Shift+A': () => this.toggleArchive(),
      Escape: () => this.close(),
    }
  }
}
