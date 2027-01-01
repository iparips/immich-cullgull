// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { PostRepository } from '../post-repository'

describe('PostRepository.saveOrder', () => {
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((assetId) => aFoundPhoto({ assetId }))
  let repository: PostRepository
  const saveFound = (...photos: (typeof a)[]) => repository.saveFound([aFoundGroup({ photos })])
  const readIds = () =>
    repository.listPosts().flatMap(({ photos }) => photos.map(({ found }) => found.assetId))

  beforeEach(() => {
    repository = new PostRepository(openTestDatabase())
    saveFound(a, b, c)
  })

  it('puts the photos in that order', () => {
    repository.saveOrder(1, ['c', 'a', 'b'])

    expect(readIds()).toEqual(['c', 'a', 'b'])
  })

  it('leaves the same photos in another group as they were', () => {
    repository.saveFound([
      aFoundGroup({ photos: [a, b] }),
      aFoundGroup({ tagName: 'cullgull/2026-12/zoo', tagId: 'tag-zoo', photos: [a, b] }),
    ])

    repository.saveOrder(1, ['b', 'a'])

    expect(readIds()).toEqual(['b', 'a', 'a', 'b'])
  })

  it('keeps the order over a refresh, with photos that are new last, by time', () => {
    repository.saveOrder(1, ['c', 'b', 'a'])
    const e = aFoundPhoto({ assetId: 'e' })

    saveFound(e, a, b, d, c)

    expect(readIds()).toEqual(['c', 'b', 'a', 'e', 'd'])
  })

  it('gives a photo its place again when it left and came back', () => {
    repository.saveOrder(1, ['c', 'b', 'a'])
    saveFound(a, c)

    saveFound(a, b, c)

    expect(readIds()).toEqual(['c', 'b', 'a'])
  })

  it('changes nothing and throws when the group has no such photo', () => {
    expect(() => repository.saveOrder(1, ['c', 'b', 'x'])).toThrow(
      'This photo or group is no longer here. Reload the page.',
    )

    expect(readIds()).toEqual(['a', 'b', 'c'])
  })
})
