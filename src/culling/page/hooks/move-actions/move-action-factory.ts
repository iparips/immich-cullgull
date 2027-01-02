import { GroupRest } from '../../../rules'
import type { CullSession } from '../../session/cull-session'
import { MoveBlocker } from '../../session/moves/move-blocker'
import { MoveAction } from './move-action'

/** Leaves the count out when it is zero. */
const describe = (verb: string, count: number, noun: string) =>
  [verb, 'the', ...(count > 0 ? [count] : []), noun].join(' ')

interface UnpickedOptions {
  /** Such as ' of 2024' or ' (Shift+D)'. */
  labelEnd?: string
  /** Whether it waits for a pick, so that one press cannot take every photo. */
  needsPick?: boolean
}

/**
 * Builds the buttons that trash or archive photos, each with why it may not be pressed.
 *
 * Externals:
 * - Cullgull's server: reads, writes
 * - Browser localStorage: writes
 */
export class MoveActionFactory {
  constructor(private readonly session: CullSession) {}

  buildTrashUnpicked(
    photoIds: readonly string[],
    trashFn: () => void,
    { labelEnd = '', needsPick = false }: UnpickedOptions = {},
  ): MoveAction {
    const rest = GroupRest.build(photoIds, this.session.state.album)
    const count = rest.photoIds.length
    const label = `${describe('Delete', count, 'unpicked')}${labelEnd}`
    const isMissingPick = needsPick && rest.keeperIds.length === 0
    const ownReason = isMissingPick ? 'Pick a photo to keep first' : null
    return this.buildTrash({ label, count }, trashFn, ownReason)
  }

  buildTrashCulled(photoIds: readonly string[]): MoveAction {
    const { culledIds } = this.session.state.album
    const count = photoIds.filter((id) => culledIds.has(id)).length
    const label = `${describe('Delete', count, 'culled')} (Shift+X)`
    return this.buildTrash({ label, count }, () => void this.session.trashCulled(photoIds))
  }

  /** Of the weekly picks, which moveFn copies before it deletes. With no text, it only deletes. */
  buildCopyAndDelete(
    photoIds: readonly string[],
    hasText: boolean,
    moveFn: () => void,
  ): MoveAction {
    const count = photoIds.length
    const verb = hasText ? 'Copy and delete' : 'Delete'
    return this.buildTrash({ label: count > 0 ? `${verb} ${count}` : verb, count }, moveFn)
  }

  /** One open photo, or null when none is left. */
  buildArchivePhoto(photoId: string | null, archiveFn: (photoId: string) => void): MoveAction {
    const button = { label: 'Archive (Shift+A)', count: photoId === null ? 0 : 1 }
    return this.buildArchive(button, () => photoId !== null && archiveFn(photoId))
  }

  /** Whatever their marks. */
  buildArchiveSelected(photoIds: readonly string[]): MoveAction {
    const count = photoIds.length
    const label = `${describe('Archive', count, 'selected')} (Shift+A)`
    return this.buildArchive({ label, count }, () => void this.session.archivePhotos(photoIds))
  }

  private buildTrash(
    { label, count }: { label: string; count: number },
    moveFn: () => void,
    ownReason: string | null = null,
  ): MoveAction {
    const planned = { trashCount: count, archiveCount: 0, ownReason }
    const blocker = MoveBlocker.findReason(this.session, planned)
    return new MoveAction({ label, count, isDelete: true }, blocker, moveFn)
  }

  private buildArchive(
    { label, count }: { label: string; count: number },
    moveFn: () => void,
  ): MoveAction {
    const planned = { trashCount: 0, archiveCount: count, ownReason: null }
    const blocker = MoveBlocker.findReason(this.session, planned)
    return new MoveAction({ label, count, isDelete: false }, blocker, moveFn)
  }
}
