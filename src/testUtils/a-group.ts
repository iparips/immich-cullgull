import { PhotoGroup } from '../culling/photo-group'

interface GroupFields {
  photoIds?: string[]
  isMadeByHand?: boolean
}

export function aGroup({
  photoIds = ['a', 'b'],
  isMadeByHand = false,
}: GroupFields = {}): PhotoGroup {
  return new PhotoGroup(photoIds, isMadeByHand)
}
