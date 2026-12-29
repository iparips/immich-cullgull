import type { NamedAlbum } from '../../../../../shared/wire/models/album-summary'
import { TIMELINE_ID } from '../../../../../shared/wire/models/timeline'
import { AlbumChangeBlocker } from '../../../session/albums/album-change-blocker'
import type { CullSession } from '../../../session/cull-session'
import { AlbumSorter } from '../../albums/album-sorter'

export interface AlbumTick {
  album: NamedAlbum
  /** The name, and how many of the photos it holds when not all. */
  label: string
  isTicked: boolean
  /** A press is ignored meanwhile. */
  isWaiting: boolean
  heldIds: readonly string[]
  /** Those this menu took out that are not back in it. */
  takenOutIds: readonly string[]
}

/** By album ID, every album unticked in this menu, with the photos that came out of it. */
export type TakenOut = ReadonlyMap<string, { album: NamedAlbum; photoIds: readonly string[] }>

/** The albums that a menu's photos are in, or were until this menu took them out. */
export class AlbumTicks {
  readonly rows: readonly AlbumTick[]
  /** The open album, and those holding all the photos, counting the ones taken out here. */
  readonly fullIds: ReadonlySet<string>

  private constructor(
    private readonly session: CullSession,
    private readonly openAlbum: NamedAlbum,
    private readonly photoIds: readonly string[],
    private readonly takenOut: TakenOut,
  ) {
    this.rows = this.listAlbums()
      .map((album) => this.buildRow(album))
      .filter(({ album, heldIds }) => heldIds.length > 0 || takenOut.has(album.id))
    const isFull = ({ heldIds, takenOutIds }: AlbumTick) =>
      heldIds.length + takenOutIds.length === photoIds.length
    this.fullIds = new Set([openAlbum.id, ...this.rows.filter(isFull).map(({ album }) => album.id)])
  }

  static build(
    session: CullSession,
    openAlbum: NamedAlbum,
    photoIds: readonly string[],
    takenOut: TakenOut,
  ): AlbumTicks {
    return new AlbumTicks(session, openAlbum, photoIds, takenOut)
  }

  /** The open album first, then the others from Z to A. */
  private listAlbums(): NamedAlbum[] {
    const { otherAlbums } = this.session
    const others = [
      ...this.photoIds.flatMap((id) => otherAlbums?.[id] ?? []),
      ...[...this.takenOut.values()].map(({ album }) => album),
    ]
    const byId = new Map(others.map((album) => [album.id, album]))
    byId.delete(this.openAlbum.id)
    const open = this.openAlbum.id === TIMELINE_ID ? [] : [this.openAlbum]
    return [...open, ...AlbumSorter.sortByName([...byId.values()])]
  }

  private buildRow(album: NamedAlbum): AlbumTick {
    const heldIds = this.findHeldIds(album.id)
    const held = new Set(heldIds)
    const takenOutIds = (this.takenOut.get(album.id)?.photoIds ?? []).filter((id) => !held.has(id))
    const change = this.session.changingAlbums.get(album.id)
    const isTicked = change ? change === 'adding' : heldIds.length > 0
    const isOpen = album.id === this.openAlbum.id
    const isBlocked = AlbumChangeBlocker.isBlocked(this.session, album.id, isOpen)
    const isWaiting = isBlocked || (!isTicked && takenOutIds.length === 0)
    const label = this.buildLabel(album.name, heldIds.length)
    return { album, label, isTicked, isWaiting, heldIds, takenOutIds }
  }

  private findHeldIds(albumId: string): readonly string[] {
    const { otherAlbums, state } = this.session
    if (albumId === this.openAlbum.id) {
      const shownIds = new Set(state.album.photos.map(({ id }) => id))
      return this.photoIds.filter((id) => shownIds.has(id))
    }
    return this.photoIds.filter((id) => otherAlbums?.[id]?.some((other) => other.id === albumId))
  }

  private buildLabel(name: string, heldCount: number): string {
    const isPart = heldCount > 0 && heldCount < this.photoIds.length
    return isPart ? `${name}, ${heldCount} of ${this.photoIds.length}` : name
  }
}
