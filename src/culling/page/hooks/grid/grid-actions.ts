import { DEFAULT_GAP_SECONDS } from '../../../rules'
import type { CullSession } from '../../session/cull-session'
import type { MoveAction } from '../move-actions/move-action'
import { MoveActionFactory } from '../move-actions/move-action-factory'
import { CullShortcuts } from '../shortcuts/cull-shortcuts'
import { Shortcut } from '../../../../shared/keyboard'
import { UndoShortcut } from '../shortcuts/undo-shortcut'
import type { GridOpener } from './grid-opener'
import { SelectionActions } from './selection-actions'
import type { PhotoSelection } from '../../../../shared/photo-grid'

interface Arranging {
  gapText: string
  /** Null to group the photos of every year. */
  year: number | null
}

/**
 * Does what each key, button and click in the album grid asks for.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: reads, writes
 */
export class GridActions {
  readonly selected: SelectionActions

  constructor(
    private readonly session: CullSession,
    private readonly selection: PhotoSelection,
    private readonly opener: GridOpener,
    private readonly arranging: Arranging,
  ) {
    this.selected = new SelectionActions(session, selection)
  }

  groupByTime(): void {
    const gapSeconds = Number(this.arranging.gapText)
    this.session.update((state) =>
      state.groupByTime(gapSeconds > 0 ? gapSeconds : DEFAULT_GAP_SECONDS, this.arranging.year),
    )
  }

  /** Those of the whole album, whatever the year or filter. */
  buildTrashCulled(): MoveAction {
    const { photos } = this.session.state.album
    return new MoveActionFactory(this.session).buildTrashCulled(photos.map(({ id }) => id))
  }

  handleClick(photoId: string, action: string | undefined, isShifted: boolean): void {
    if (action === 'pick') void this.session.toggleMark(photoId, 'picked')
    else if (action === 'cull') void this.session.toggleMark(photoId, 'culled')
    else if (action === 'group') this.selectGroupOf(photoId)
    else if (isShifted) this.selection.selectTo(photoId)
    else this.selection.toggle(photoId)
  }

  /** Opens that photo alone, whatever is selected. Its two clicks leave the selection as it was. */
  handleDoubleClick(photoId: string, action: string | undefined): void {
    if (action === undefined) this.opener.viewAlone(photoId)
  }

  buildShortcuts(focusedId: string | null): readonly Shortcut[] {
    const select = (photoId: string) =>
      new Shortcut('Select', { ' ': () => this.selection.toggle(photoId) })
    return [
      ...(focusedId === null ? [] : this.buildPhotoShortcuts(focusedId)),
      new Shortcut('Open the selected photos, or else the selected group or the next one', {
        Enter: () => this.opener.openWithEnter(),
      }),
      ...(focusedId === null ? [] : [select(focusedId)]),
      ...this.buildSelectedShortcuts(),
      new Shortcut('Auto group by time', { a: () => this.groupByTime() }),
      new Shortcut('Delete the culled', { 'Shift+X': () => this.buildTrashCulled().run() }),
      UndoShortcut.build(this.session),
      new Shortcut('Clear the selection', { Escape: () => this.selection.clear() }),
    ]
  }

  private buildSelectedShortcuts(): readonly Shortcut[] {
    return [
      new Shortcut('Group the selected', { g: () => this.selected.group() }),
      new Shortcut('Archive the selected', {
        'Shift+A': () => this.selected.buildArchive().run(),
      }),
      new Shortcut('Summarise the selected with Mistral', {
        'Shift+S': () => this.opener.summarise(),
      }),
    ]
  }

  private buildPhotoShortcuts(focusedId: string): readonly Shortcut[] {
    const photoIds = this.getSelectedOrFocused(focusedId)
    const labels = {
      cull: 'Cull the photo, or all when several are selected',
      takeOff: 'Take the pick or cull off, from one or all selected',
    }
    return [
      new Shortcut('Pick or unpick', {
        p: () => void this.session.toggleMark(focusedId, 'picked'),
      }),
      ...CullShortcuts.build(this.session, photoIds, labels, () => this.selected.cull(photoIds)),
      new Shortcut('Make a favourite, or undo it, for one or all selected', {
        f: () => this.selected.toggleFavourites(photoIds),
      }),
    ]
  }

  /** One selected photo does not count, so that X acts on the focused photo, as P does. */
  private getSelectedOrFocused(focusedId: string): string[] {
    const { selectedIds } = this.selection
    return selectedIds.size > 1 ? [...selectedIds] : [focusedId]
  }

  private selectGroupOf(photoId: string): void {
    const group = this.session.state.groups.find(({ photoIds }) => photoIds.includes(photoId))
    if (group) this.session.update((state) => state.selectGroup(group.id))
  }
}
