// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AlbumChoiceRepository } from '../album-choice-repository'
import { AlbumChoice } from '../models/album-choice'

describe('AlbumChoiceRepository', () => {
  it('finds nothing when no album was chosen', () => {
    expect(new AlbumChoiceRepository(openTestDatabase()).find()).toBeNull()
  })

  it('finds the second album alone, with its stray tags, when two were saved', () => {
    const repository = new AlbumChoiceRepository(openTestDatabase())
    const strayTags = [{ tagName: 'cullgull/trams', photoCount: 2 }]
    repository.save(
      new AlbumChoice({ id: 'a', name: 'First' }, '2027-01-01T10:00:00.000Z', strayTags),
    )

    repository.save(
      new AlbumChoice({ id: 'b', name: 'Second' }, '2027-01-02T10:00:00.000Z', [
        { tagName: 'cullgull/boats', photoCount: 1 },
      ]),
    )

    expect(repository.find()).toEqual({
      album: { id: 'b', name: 'Second' },
      readAt: '2027-01-02T10:00:00.000Z',
      strayTags: [{ tagName: 'cullgull/boats', photoCount: 1 }],
    })
  })
})
