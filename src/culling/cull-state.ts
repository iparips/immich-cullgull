import type { CullAlbum } from './cull-album'
import { PhotoGroup } from './photo-group'
import type { PhotoOrder } from './photo-sorter'
import { TimeGrouper } from './time-grouper'

const SMALLEST_GROUP = 2

export class CullState {
  constructor(
    readonly album: CullAlbum,
    readonly groups: readonly PhotoGroup[],
    readonly currentIndex: number | null,
  ) {}

  /** Groups the year's photos, or all of them. Keeps groups made by hand, and selects the first. */
  groupByTime(gapSeconds: number, year: number | null = null): CullState {
    const madeByHand = this.groups.filter(({ isMadeByHand }) => isMadeByHand)
    const takenIds = new Set(madeByHand.flatMap(({ photoIds }) => photoIds))
    const free = this.album.getPhotosToGroup(year).filter(({ id }) => !takenIds.has(id))
    const groups = this.sortByFirstPhoto([...madeByHand, ...TimeGrouper.group(free, gapSeconds)])
    return this.buildSelecting(groups, 0)
  }

  /** Takes the photos out of any other group, and selects no group. Videos are left out. */
  groupByHand(photoIds: readonly string[]): CullState {
    const chosenIds = new Set(photoIds)
    const chosen = this.album.photos.filter(({ id, isVideo }) => chosenIds.has(id) && !isVideo)
    if (chosen.length < SMALLEST_GROUP) return this
    const ids = chosen.map(({ id }) => id)
    const group = new PhotoGroup(ids, true)
    const others = this.groups
      .map((other) => other.remove(ids))
      .filter((other) => other.photoIds.length >= SMALLEST_GROUP)
    return new CullState(this.album, this.sortByFirstPhoto([...others, group]), null)
  }

  /** Puts the groups in the photos' new order, with the same one selected. */
  sortPhotos(order: PhotoOrder): CullState {
    const current = this.getCurrentGroup()
    const sorted = new CullState(this.album.sortPhotos(order), this.groups, null)
    const groups = sorted.sortByFirstPhoto(this.groups)
    return new CullState(sorted.album, groups, current && groups.indexOf(current))
  }

  selectGroup(index: number): CullState {
    return new CullState(this.album, this.groups, index)
  }

  /** Marks the current group looked at, drops it and selects the next. */
  moveOn(): CullState {
    const group = this.getCurrentGroup()
    if (!group) return this
    const next = new CullState(this.album.markLookedAt(group.photoIds), this.groups, null)
    return next.buildSelecting(
      this.groups.filter((other) => other !== group),
      this.groups.indexOf(group),
    )
  }

  /** Drops the group instead when it is empty, and selects the next. */
  replaceCurrentGroup(group: PhotoGroup): CullState {
    if (group.photoIds.length === 0 && this.currentIndex !== null) {
      const others = this.groups.filter((_, index) => index !== this.currentIndex)
      return this.buildSelecting(others, this.currentIndex)
    }
    const groups = this.groups.map((other, index) => (index === this.currentIndex ? group : other))
    return new CullState(this.album, groups, this.currentIndex)
  }

  /** Drops photos no longer in the album from every group. */
  replaceAlbum(album: CullAlbum): CullState {
    const albumIds = new Set(album.photos.map(({ id }) => id))
    const groups = this.groups.map((group) =>
      group.remove(group.photoIds.filter((id) => !albumIds.has(id))),
    )
    const isKept = ({ photoIds }: PhotoGroup) => photoIds.length > 0
    const next = new CullState(album, groups.filter(isKept), null)
    if (this.currentIndex === null) return next
    return next.buildSelecting(
      next.groups,
      groups.slice(0, this.currentIndex).filter(isKept).length,
    )
  }

  getCurrentGroup(): PhotoGroup | null {
    return this.currentIndex === null ? null : this.groups[this.currentIndex]
  }

  /** Null when the photo is in no group. */
  findGroupIndex(photoId: string): number | null {
    const index = this.groups.findIndex(({ photoIds }) => photoIds.includes(photoId))
    return index < 0 ? null : index
  }

  /** Selects the first group when none is selected. */
  selectAnyGroup(): CullState {
    return this.buildSelecting(this.groups, this.currentIndex ?? 0)
  }

  private buildSelecting(groups: readonly PhotoGroup[], index: number): CullState {
    return new CullState(this.album, groups, index < groups.length ? index : null)
  }

  private sortByFirstPhoto(groups: readonly PhotoGroup[]): PhotoGroup[] {
    const positions = new Map(this.album.photos.map(({ id }, index) => [id, index]))
    const getPosition = ({ photoIds }: PhotoGroup) => positions.get(photoIds[0]) ?? 0
    return groups.toSorted((a, b) => getPosition(a) - getPosition(b))
  }
}
