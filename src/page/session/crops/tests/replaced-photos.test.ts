import { describe, expect, it } from 'vitest'
import { ReplacedPhotos } from '../replaced-photos'

describe('ReplacedPhotos', () => {
  const findAll = (replaced: ReplacedPhotos) => ['a', 'b', 'c'].map((id) => replaced.find(id))
  const twice = new ReplacedPhotos().replace('a', 'b').replace('b', 'c')

  it('finds a photo that nothing replaced as itself', () => {
    expect(new ReplacedPhotos().find('a')).toBe('a')
  })

  it('finds the last of two replacements from the first', () => {
    expect(findAll(twice)).toEqual(['c', 'c', 'c'])
  })

  it('finds the original from both once a replacement is undone', () => {
    expect(findAll(twice.replace('c', 'b'))).toEqual(['b', 'b', 'b'])
  })

  it('finds the newest from every one when it is replaced again', () => {
    const undone = new ReplacedPhotos().replace('a', 'b').replace('b', 'a')

    expect(findAll(undone.replace('a', 'c'))).toEqual(['c', 'c', 'c'])
  })

  it('stays as it is when an edit keeps the ID', () => {
    expect(twice.replace('c', 'c')).toBe(twice)
  })
})
