// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { ImmichError, PhotoTagger } from '../../../shared/immich'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'
import { TagPattern } from '../../rules'
import { GroupTagger } from '../group-tagger'
import { PostTagReader } from '../post-tag-reader'

const TRAMS = 'cullgull/2026-12/trams'

describe('GroupTagger', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let tagger: GroupTagger
  /** Immich has these tags, and takes every change. */
  const haveTags = (...names: string[]) =>
    sendJson.mockImplementation((_, path, body) =>
      Promise.resolve(
        path === '/api/tags'
          ? names.map((value) => ({ id: `id-of-${value}`, value }))
          : (body as { ids: string[] }).ids.map((id) => ({ id, success: true })),
      ),
    )
  const listUntagged = () =>
    sendJson.mock.calls.filter(([method]) => method === 'DELETE').map(([, path]) => path)

  beforeEach(() => {
    const fake = aFakeSender()
    sendJson = fake.sendJson
    tagger = new GroupTagger(
      new PostTagReader(fake.sender, new TagPattern()),
      new PhotoTagger(fake.sender),
    )
  })

  describe('tag', () => {
    it('makes the tag, puts it on the photos and returns what changed', async () => {
      haveTags(TRAMS)

      const change = await tagger.tag(TRAMS, ['a', 'b'])

      expect(sendJson.mock.calls).toEqual([
        ['PUT', '/api/tags', { tags: [TRAMS] }],
        ['PUT', `/api/tags/id-of-${TRAMS}/assets`, { ids: ['a', 'b'] }],
      ])
      expect(change).toEqual({ changedIds: ['a', 'b'], refusals: [] })
    })

    it('throws the error of Immich when the tag is made and tagging fails', async () => {
      const error = new ImmichError('Immich answered 403', 403)
      sendJson.mockResolvedValueOnce([{ id: 'tag-1' }]).mockRejectedValueOnce(error)

      await expect(tagger.tag(TRAMS, ['a'])).rejects.toThrow(error)
    })
  })

  describe('untag', () => {
    it('takes off that tag, and not the one below it', async () => {
      haveTags(TRAMS, `${TRAMS}/night`)

      const change = await tagger.untag(TRAMS, ['a'])

      expect(listUntagged()).toEqual([`/api/tags/id-of-${TRAMS}/assets`])
      expect(change).toEqual({ changedIds: ['a'], refusals: [] })
    })

    it('changes nothing when Immich no longer has the tag', async () => {
      haveTags('cullgull')

      const change = await tagger.untag(TRAMS, ['a'])

      expect(listUntagged()).toEqual([])
      expect(change).toEqual({ changedIds: [], refusals: [] })
    })
  })

  it('takes off the tag and those below it, and no other, from untagWithTagsBelow', async () => {
    haveTags(TRAMS, `${TRAMS}/night`, `${TRAMS}/night/late`, `${TRAMS}-at-night`)

    const change = await tagger.untagWithTagsBelow(TRAMS, ['a'])

    expect(listUntagged()).toEqual([
      `/api/tags/id-of-${TRAMS}/assets`,
      `/api/tags/id-of-${TRAMS}/night/assets`,
      `/api/tags/id-of-${TRAMS}/night/late/assets`,
    ])
    expect(change).toEqual({ changedIds: ['a'], refusals: [] })
  })
})
