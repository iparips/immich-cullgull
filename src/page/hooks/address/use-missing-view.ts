import { useLayoutEffect, useRef } from 'react'
import type { CullAlbum, CullState } from '../../../culling'
import type { AlbumAddress } from '../../address/album-address'
import type { AddressedView } from '../../address/view-finder'
import type { AlbumNavigation } from './use-page-address'

interface ShownView {
  step: number
  /** For an open photo, those to show in its place, the best first. */
  nearbyIds: readonly string[]
}

/**
 * Moves on from an address with nothing to show, before the browser paints. What the user saw go
 * needs no reason, and anything else gets one.
 */
export function useMissingView(
  view: AddressedView,
  navigation: AlbumNavigation,
  state: CullState,
): void {
  const shownRef = useRef<ShownView | null>(null)
  useLayoutEffect(() => {
    const { address, step, push, replace } = navigation
    if (view.kind !== 'missing') {
      shownRef.current = { step, nearbyIds: findNearbyIds(view, address, state.album) }
    } else if (shownRef.current?.step === step) {
      push(findNextAddress(shownRef.current, address, state))
    } else {
      replace(address.moveToGrid(), view.reason)
    }
  })
}

/** The photos listed after the open one, then those before it, the nearest first. */
function findNearbyIds(
  view: AddressedView,
  { arrangement }: AlbumAddress,
  album: CullAlbum,
): readonly string[] {
  if (view.kind !== 'photo') return []
  const listedIds = album.getListedPhotos(arrangement.filter, view.photo.id).map(({ id }) => id)
  const index = listedIds.indexOf(view.photo.id)
  return [...listedIds.slice(index + 1), ...listedIds.slice(0, index).toReversed()]
}

function findNextAddress(
  { nearbyIds }: ShownView,
  address: AlbumAddress,
  state: CullState,
): AlbumAddress {
  if (address.kind === 'group') return findNextGroupAddress(address, state)
  const albumIds = new Set(state.album.photos.map(({ id }) => id))
  const nextId = nearbyIds.find((id) => albumIds.has(id))
  return nextId === undefined ? address.moveToGrid() : address.moveToPhoto(nextId)
}

/** Finishing a group selects the one after it, and none after the last. */
function findNextGroupAddress(address: AlbumAddress, state: CullState): AlbumAddress {
  const next = state.getCurrentGroup()
  return next ? address.moveToGroup(next.id) : address.moveToGrid()
}
