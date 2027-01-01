import { describe, expect, it } from 'vitest'
import { aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aGroupView, aPhotoView } from '../../testUtils/a-posts-view'
import type { GroupView } from '../../wire/models/posts-view'
import { PostChecker } from '../post-checker'

const BOATS = 'cullgull/2026-12/boats'
const BIRDS = 'cullgull/2026-12/birds'

describe('PostChecker', () => {
  const checker = new PostChecker(
    aServerLimits({ maxCharacters: 10, maxAltCharacters: 5, maxPhotos: 2 }),
  )
  const photos = ['a', 'b', 'c'].map((assetId) => aPhotoView({ assetId }))

  describe('findProblems', () => {
    const findProblems = (fields: Partial<GroupView>) =>
      checker.findProblems(aGroupView({ caption: 'Trams', ...fields }))
    const findTagProblems = (otherTags: string[]) =>
      findProblems({
        tagName: 'cullgull/2026-12/trams',
        photos: [aPhotoView({ fileName: 'tram.jpg', otherTags })],
      })

    it.each([
      ['the group is in order', {}],
      ['the caption is at the limit exactly', { caption: '0123456789' }],
      ['it holds more photos than the server takes', { photos }],
    ])('finds none when %s', (_, fields) => {
      expect(findProblems(fields)).toEqual([])
    })

    it.each(['', ' \n'])('asks for a caption when it is %j', (caption) => {
      expect(findProblems({ caption })).toEqual(['Write a caption.'])
    })

    it.each([
      ['0123456789a', "The caption is 1 character over the server's limit."],
      ['0123456789ab', "The caption is 2 characters over the server's limit."],
    ])('says how far over the limit the caption "%s" is', (caption, problem) => {
      expect(findProblems({ caption })).toEqual([problem])
    })

    it('names the photo whose alt text is over the limit', () => {
      const photo = aPhotoView({ fileName: 'tram.jpg', altText: '0123456' })

      expect(findProblems({ photos: [photo] })).toEqual([
        "The alt text of tram.jpg is 2 characters over the server's limit.",
      ])
    })

    it('finds none when the long alt text is on a photo past the limit of photos', () => {
      const [a, b, c] = photos

      expect(findProblems({ photos: [a, b, { ...c, altText: '0123456' }] })).toEqual([])
    })

    it('names the photo and its other tag when it has one', () => {
      expect(findTagProblems([BOATS])).toEqual([
        `tram.jpg is also tagged ${BOATS}. Tag it cullgull/2026-12/trams alone, then press "Refresh".`,
      ])
    })

    it.each([
      [[BIRDS, BOATS], `${BIRDS} and ${BOATS}`],
      [[BIRDS, BOATS, 'cullgull/2027-01/a'], `${BIRDS}, ${BOATS} and cullgull/2027-01/a`],
    ])('joins several other tags: %j', (otherTags, joined) => {
      expect(findTagProblems(otherTags)[0]).toContain(`is also tagged ${joined}. Tag it`)
    })

    it('names a photo with another tag past the limit of photos too', () => {
      const [a, b, c] = photos

      expect(findProblems({ photos: [a, b, { ...c, otherTags: [BOATS] }] })).toHaveLength(1)
    })

    it('says there is no photo before asking for a caption when it holds videos alone', () => {
      expect(findProblems({ photos: [], videoCount: 2, caption: '' })).toEqual([
        'This group has no photo to send.',
        'Write a caption.',
      ])
    })
  })

  describe('listSentPhotos', () => {
    it('gives the first ones when there are more than the server takes', () => {
      expect(checker.listSentPhotos(aGroupView({ photos }))).toEqual(photos.slice(0, 2))
    })

    it('gives them all when there are fewer', () => {
      expect(checker.listSentPhotos(aGroupView({ photos: [photos[0]] }))).toEqual([photos[0]])
    })
  })

  describe('looksLikeHtml', () => {
    it.each([
      ['a <b> c', true],
      ['I <3 trams', true],
      ['a < b', false],
    ])('answers for "%s" with %s', (caption, expected) => {
      expect(PostChecker.looksLikeHtml(caption)).toBe(expected)
    })
  })
})
