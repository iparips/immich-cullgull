import { expect, it } from 'vitest'
import { PhotoGroup } from '../photo-group'

it('drops the photo from a PhotoGroup on remove', () => {
  expect(new PhotoGroup(['a', 'b', 'c'], true).remove(['b'])).toEqual(
    new PhotoGroup(['a', 'c'], true),
  )
})
