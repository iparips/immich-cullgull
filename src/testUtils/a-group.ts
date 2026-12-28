import { PhotoGroup } from '../culling/photo-group'

interface GroupFields {
  photoIds?: string[]
  isMadeByHand?: boolean
  id?: string
}

export function aGroup({
  photoIds = ['a', 'b'],
  isMadeByHand = false,
  id = photoIds.join('-'),
}: GroupFields = {}): PhotoGroup {
  return new PhotoGroup(photoIds, isMadeByHand, id)
}
