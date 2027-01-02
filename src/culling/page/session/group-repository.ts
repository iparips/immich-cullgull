import { PhotoGroup } from '../../rules'

const KEY_PREFIX = 'immich-keepers.groups.'

type StoredGroup = Pick<PhotoGroup, 'id' | 'photoIds' | 'isMadeByHand'>

/**
 * Keeps one album's groups, in this browser's localStorage.
 *
 * Externals:
 * - Browser localStorage: reads, writes
 */
export class GroupRepository {
  /** The text last read or written, or null for none. */
  private lastText: string | null = null

  constructor(
    private readonly albumId: string,
    private readonly closedSignal: AbortSignal,
  ) {}

  /** Empty when nothing usable is stored. */
  read(): PhotoGroup[] {
    try {
      this.lastText = window.localStorage.getItem(this.getKey())
      return GroupRepository.parse(this.lastText)
    } catch {
      return []
    }
  }

  /**
   * False when the browser refuses. Writes nothing once the album is closed, nor what it wrote
   * last, since every pick builds the same groups anew and another tab may have changed them.
   */
  save(groups: readonly PhotoGroup[]): boolean {
    const text = groups.length === 0 ? null : GroupRepository.format(groups)
    if (this.closedSignal.aborted || text === this.lastText) return true
    this.lastText = text
    try {
      this.write(text)
      return true
    } catch {
      return false
    }
  }

  private write(text: string | null): void {
    if (text === null) window.localStorage.removeItem(this.getKey())
    else window.localStorage.setItem(this.getKey(), text)
  }

  private getKey(): string {
    return KEY_PREFIX + this.albumId
  }

  private static format(groups: readonly PhotoGroup[]): string {
    const stored = groups.map(({ id, photoIds, isMadeByHand }): StoredGroup => ({
      id,
      photoIds,
      isMadeByHand,
    }))
    return JSON.stringify(stored)
  }

  /** Throws when the text is not JSON. */
  private static parse(text: string | null): PhotoGroup[] {
    const stored: unknown = JSON.parse(text ?? '[]')
    if (!Array.isArray(stored) || !stored.every(GroupRepository.isStoredGroup)) return []
    return stored.map(
      ({ id, photoIds, isMadeByHand }) => new PhotoGroup(photoIds, isMadeByHand, id),
    )
  }

  private static isStoredGroup(value: unknown): value is StoredGroup {
    const { id, photoIds, isMadeByHand } = (value ?? {}) as Record<string, unknown>
    const hasPhotoIds =
      Array.isArray(photoIds) && photoIds.every((photoId) => typeof photoId === 'string')
    return typeof id === 'string' && hasPhotoIds && typeof isMadeByHand === 'boolean'
  }
}
