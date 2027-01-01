// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { FoundGroup } from '../../immich/models/found-group'
import type { SqlDatabase } from '../../store'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { PostRepository } from '../post-repository'

const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'
const [a, b] = ['a', 'b'].map((assetId) => aFoundPhoto({ assetId }))

describe('PostRepository.saveFound', () => {
  let database: SqlDatabase
  let repository: PostRepository
  /** Each post as its tag, its caption, and its photos with their alt text. */
  const readPosts = () =>
    repository
      .listPosts()
      .map(({ tagName, caption, photos }) => [
        tagName,
        caption,
        photos.map(({ found, altText }) => `${found.assetId}: ${altText}`),
      ])
  const readTagIds = () =>
    database
      .prepare('SELECT id, tag_id FROM post ORDER BY id')
      .all()
      .map((row) => (row as { tag_id: string | null }).tag_id)

  beforeEach(() => {
    database = openTestDatabase()
    repository = new PostRepository(database)
  })

  describe('when a group with text was saved before', () => {
    beforeEach(() => {
      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-1', photos: [a, b] })])
      repository.saveCaption(1, 'Trams at night')
      repository.saveAltText(1, 'b', 'A yellow tram')
    })

    it('keeps its text, and takes the new order and the new details', () => {
      const edited = aFoundPhoto({ assetId: 'b', pictureVersion: 'BBBB' })

      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-1', photos: [edited, a] })])

      expect(readPosts()).toEqual([[TRAMS, 'Trams at night', ['b: A yellow tram', 'a: ']]])
      expect(repository.findPost(1)?.photos[0].found).toEqual(edited)
    })

    it('keeps its post when the tag was made again with a new ID', () => {
      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-2', photos: [a] })])

      expect(readPosts()).toEqual([[TRAMS, 'Trams at night', ['a: ']]])
      expect(readTagIds()).toEqual(['tag-2'])
    })

    it('keeps its post under the new name when the tag was renamed', () => {
      repository.saveFound([aFoundGroup({ tagName: BOATS, tagId: 'tag-1', photos: [a] })])

      expect(readPosts()).toEqual([[BOATS, 'Trams at night', ['a: ']]])
    })

    it('joins the older post of its new name when the tag was renamed to one', () => {
      repository.saveFound([aFoundGroup({ tagName: BOATS, tagId: 'tag-2', photos: [a] })])
      repository.saveCaption(2, 'Boats')

      repository.saveFound([aFoundGroup({ tagName: BOATS, tagId: 'tag-1', photos: [a, b] })])

      expect(readPosts()).toEqual([[BOATS, 'Boats', ['a: ', 'b: ']]])
      expect(readTagIds()).toEqual([null, 'tag-1'])
      expect(repository.findPost(1)?.caption).toBe('Trams at night')
    })

    it('leaves the post with its name when the tag was renamed and another made of that name', () => {
      repository.saveFound([
        aFoundGroup({ tagName: BOATS, tagId: 'tag-1', photos: [a] }),
        aFoundGroup({ tagName: TRAMS, tagId: 'tag-2', photos: [b] }),
      ])

      expect(readPosts()).toEqual([
        [BOATS, '', ['a: ']],
        [TRAMS, 'Trams at night', ['b: A yellow tram']],
      ])
    })

    it('gives a photo its alt text again when it left and came back', () => {
      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-1', photos: [a] })])
      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-1', photos: [a, b] })])

      expect(readPosts()).toEqual([[TRAMS, 'Trams at night', ['a: ', 'b: A yellow tram']]])
    })

    it('gives the group its caption again when it was gone and came back', () => {
      repository.saveFound([])
      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-1', photos: [a] })])

      expect(readPosts()).toEqual([[TRAMS, 'Trams at night', ['a: ']]])
    })

    it('leaves every group as it was when a write fails half-way', () => {
      const broken = { ...a, fileName: null as unknown as string }
      const groups: FoundGroup[] = [
        aFoundGroup({ tagName: BOATS }),
        aFoundGroup({ tagName: TRAMS, tagId: 'tag-1', photos: [broken] }),
      ]

      expect(() => repository.saveFound(groups)).toThrow('NOT NULL constraint failed')

      expect(readPosts()).toEqual([[TRAMS, 'Trams at night', ['a: ', 'b: A yellow tram']]])
    })
  })

  it('lists a group no longer when its videos are gone too', () => {
    repository.saveFound([aFoundGroup({ photos: [], videoCount: 1 })])

    repository.saveFound([])

    expect(readPosts()).toEqual([])
  })
})
