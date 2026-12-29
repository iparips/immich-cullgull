import type { CullState, PhotoGroup } from '../../rules'
import type { Photo } from '../../../shared/wire/models/photo'
import type { AlbumAddress } from './album-address'

export type AddressedView =
  | { kind: 'grid' }
  | { kind: 'photo'; photo: Photo }
  | { kind: 'group'; group: PhotoGroup }
  /** Those still in the album. */
  | { kind: 'compare'; photoIds: readonly string[] }
  | { kind: 'weekly-picks'; screenshots: readonly Photo[] }
  | { kind: 'missing'; reason: string }

/** Looks an address up in the album as it is now. */
export class ViewFinder {
  /** Screenshots are null when none are held. */
  static find(
    address: AlbumAddress,
    state: CullState,
    screenshots: readonly Photo[] | null,
  ): AddressedView {
    switch (address.kind) {
      case 'grid':
        return { kind: 'grid' }
      case 'photo':
        return ViewFinder.findPhoto(address, state)
      case 'group':
        return ViewFinder.findGroup(address, state)
      case 'compare':
        return ViewFinder.findCompared(address, state)
      case 'weekly-picks':
        return ViewFinder.findWeeklyPicks(screenshots)
    }
  }

  private static findPhoto({ ids }: AlbumAddress, { album }: CullState): AddressedView {
    const photo = album.photos.find(({ id }) => id === ids[0])
    if (photo) return { kind: 'photo', photo }
    return { kind: 'missing', reason: 'That photo is no longer in this album.' }
  }

  private static findGroup({ ids }: AlbumAddress, state: CullState): AddressedView {
    const group = state.findGroup(ids[0])
    if (group) return { kind: 'group', group }
    const reason = 'That group is no longer here. It was finished or deleted.'
    return { kind: 'missing', reason }
  }

  private static findCompared({ ids }: AlbumAddress, { album }: CullState): AddressedView {
    const albumIds = new Set(album.photos.map(({ id }) => id))
    const photoIds = ids.filter((id) => albumIds.has(id))
    if (photoIds.length > 0) return { kind: 'compare', photoIds }
    return { kind: 'missing', reason: 'Those photos are no longer in this album.' }
  }

  private static findWeeklyPicks(screenshots: readonly Photo[] | null): AddressedView {
    if (screenshots) return { kind: 'weekly-picks', screenshots }
    const reason = 'That list of weekly picks was not kept, so the album shows instead.'
    return { kind: 'missing', reason }
  }
}
