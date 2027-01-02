// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { aFoundGroup, aFoundPhoto } from '../../testUtils/a-found-photo'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { PostRepository } from '../post-repository'

const TRAMS = 'cullgull/2026-12/trams'
const BOATS = 'cullgull/2026-12/boats'
const camera = {
  make: 'Any',
  model: 'Any One',
  lensModel: null,
  fNumber: 2.8,
  exposureTime: '1/250',
  iso: 200,
  focalLength: 35,
}

describe('PostRepository', () => {
  let repository: PostRepository
  const findId = (tagName: string) =>
    repository.listPosts().find((post) => post.tagName === tagName)?.id ?? 0

  beforeEach(() => {
    repository = new PostRepository(openTestDatabase())
  })

  describe('findPostByTag', () => {
    it('finds a post with nothing in the album', () => {
      const id = repository.savePost(TRAMS, 'Trams')

      expect(repository.findPostByTag(TRAMS)?.id).toBe(id)
    })

    it('returns null for a tag never used', () => {
      expect(repository.findPostByTag(TRAMS)).toBeNull()
    })
  })

  describe('listPosts', () => {
    it('returns posts by tag name', () => {
      repository.saveFound([aFoundGroup({ tagName: TRAMS }), aFoundGroup({ tagName: BOATS })])

      expect(repository.listPosts().map(({ tagName }) => tagName)).toEqual([BOATS, TRAMS])
    })

    it('returns everything known of a post, with its photos in position', () => {
      const first = aFoundPhoto({ assetId: 'b', isEdited: true, camera, otherTags: [BOATS] })
      const second = aFoundPhoto({ assetId: 'a' })
      repository.saveFound([
        aFoundGroup({ tagName: TRAMS, photos: [first, second], videoCount: 2 }),
      ])

      const photos = [
        { found: first, altText: '' },
        { found: second, altText: '' },
      ]
      expect(repository.listPosts()).toEqual([
        { id: 1, tagName: TRAMS, title: null, caption: '', photos, videoCount: 2 },
      ])
    })

    it('leaves out a post with no photo and no video in the album', () => {
      repository.saveFound([aFoundGroup()])
      repository.saveFound([])

      expect(repository.listPosts()).toEqual([])
    })

    it('returns a post that has videos alone, with their number', () => {
      repository.saveFound([aFoundGroup({ photos: [], videoCount: 3 })])

      expect(repository.listPosts().map(({ photos, videoCount }) => [photos, videoCount])).toEqual([
        [[], 3],
      ])
    })
  })

  describe('findPost', () => {
    it('returns the post with that ID', () => {
      repository.saveFound([aFoundGroup({ tagName: BOATS }), aFoundGroup({ tagName: TRAMS })])

      expect(repository.findPost(findId(TRAMS))?.tagName).toBe(TRAMS)
    })

    it('returns null for an ID never given', () => {
      expect(repository.findPost(7)).toBeNull()
    })
  })

  describe('savePost', () => {
    it('leaves the new post out of the list until a photo is found with its tag', () => {
      const postId = repository.savePost(TRAMS, 'Trams')
      const listed = repository.listPosts()

      repository.saveFound([aFoundGroup({ tagName: TRAMS })])

      expect(listed).toEqual([])
      expect(repository.listPosts().map(({ id, title }) => [id, title])).toEqual([
        [postId, 'Trams'],
      ])
    })

    it('keeps the ID and the caption, and takes the new title, when the tag was used before', () => {
      const postId = repository.savePost(TRAMS, 'Trams')
      repository.saveCaption(postId, 'Trams at night')

      expect(repository.savePost(TRAMS, 'Old trams')).toBe(postId)

      const post = repository.findPost(postId)
      expect([post?.title, post?.caption]).toEqual(['Old trams', 'Trams at night'])
    })

    it('saves no title when none is given', () => {
      expect(repository.findPost(repository.savePost(TRAMS, null))?.title).toBeNull()
    })

    it('has its title kept when the tag is renamed in Immich', () => {
      const postId = repository.savePost(TRAMS, 'Trams')
      repository.saveFound([aFoundGroup({ tagName: TRAMS, tagId: 'tag-1' })])

      repository.saveFound([aFoundGroup({ tagName: BOATS, tagId: 'tag-1' })])

      const post = repository.findPost(postId)
      expect([post?.tagName, post?.title]).toEqual([BOATS, 'Trams'])
    })
  })

  describe('saveCaption and saveAltText', () => {
    const readTexts = () =>
      repository
        .listPosts()
        .map(({ caption, photos }) => [caption, ...photos.map(({ altText }) => altText)])

    beforeEach(() => {
      const photos = [aFoundPhoto({ assetId: 'a' }), aFoundPhoto({ assetId: 'b' })]
      repository.saveFound([
        aFoundGroup({ tagName: BOATS, photos }),
        aFoundGroup({ tagName: TRAMS, photos }),
      ])
    })

    it('saves the caption of that post alone', () => {
      repository.saveCaption(findId(TRAMS), 'Trams at night')

      expect(readTexts()).toEqual([
        ['', '', ''],
        ['Trams at night', '', ''],
      ])
    })

    it('saves the alt text of that photo of that post alone', () => {
      repository.saveAltText(findId(TRAMS), 'a', 'A yellow tram')

      expect(readTexts()).toEqual([
        ['', '', ''],
        ['', 'A yellow tram', ''],
      ])
    })

    it('throws PostingRefusal when there is no such post', () => {
      expect(() => repository.saveCaption(7, 'Trams')).toThrow(PostingRefusal)
    })

    it('throws PostingRefusal when the post has no such photo', () => {
      expect(() => repository.saveAltText(findId(TRAMS), 'c', 'A tram')).toThrow(
        'This photo or group is no longer here. Reload the page.',
      )
    })
  })
})
