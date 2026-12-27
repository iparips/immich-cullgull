import type { Photo } from '../../../wire/models/photo'
import type { CullSession } from '../../session/cull-session'
import type { Shortcuts } from '../use-shortcuts'
import type { ViewportControls } from '../use-viewport'
import { ZoomShortcuts } from '../zoom-shortcuts'

export interface PhotoScreens {
  onShow: (photoId: string) => void
  onCompare: () => void
  onClose: () => void
}

/** What each key and button does while one photo fills the window. */
export class PhotoActions {
  readonly groupIndex: number | null
  readonly previous: Photo | undefined
  readonly next: Photo | undefined

  constructor(
    private readonly session: CullSession,
    private readonly photo: Photo,
    private readonly controls: ViewportControls,
    private readonly screens: PhotoScreens,
  ) {
    const { photos } = session.state.album
    const index = photos.indexOf(photo)
    this.previous = photos[index - 1]
    this.next = photos[index + 1]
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
    if (groupIndex === null || session.isTrashing) return
    session.update((state) => state.selectGroup(groupIndex))
    this.screens.onCompare()
  }

  togglePick(): void {
    void this.session.toggleMark(this.photo.id, 'picked')
  }

  toggleCull(): void {
    void this.session.toggleMark(this.photo.id, 'culled')
  }

  buildShortcuts(): Shortcuts {
    return {
      ...ZoomShortcuts.build(this.controls),
      ArrowLeft: () => this.show(this.previous),
      ArrowRight: () => this.show(this.next),
      Enter: () => this.viewGroup(),
      p: () => this.togglePick(),
      c: () => this.toggleCull(),
      Escape: () => this.close(),
    }
  }
}
