import { PhotoGroup } from '../culling/photo-group'

interface GroupFields {
  photoIds?: string[]
  hiddenIds?: string[]
  isMadeByHand?: boolean
}

export function aGroup({
  photoIds = ['a', 'b'],
  hiddenIds = [],
  isMadeByHand = false,
}: GroupFields = {}): PhotoGroup {
  return new PhotoGroup(photoIds, new Set(hiddenIds), isMadeByHand)
}
