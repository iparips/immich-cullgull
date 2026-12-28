import { useLayoutEffect } from 'react'
import type { ReplacedPhotos } from '../../session/crops/replaced-photos'
import type { AlbumNavigation } from './use-page-address'

/** Puts the photos that replaced others into the address, before anything shows. */
export function useReplacedAddress(
  navigation: AlbumNavigation,
  replacedPhotos: ReplacedPhotos,
): AlbumNavigation {
  const address = navigation.address.replacePhotos((id) => replacedPhotos.find(id))
  useLayoutEffect(() => {
    if (address !== navigation.address) navigation.replace(address, navigation.notice ?? undefined)
  })
  return { ...navigation, address }
}
