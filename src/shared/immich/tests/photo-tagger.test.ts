// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakeSender } from '../../testUtils/fake-immich'
import { PhotoTagger } from '../photo-tagger'

describe('PhotoTagger', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let tagger: PhotoTagger

  beforeEach(() => {
    const fakeSender = aFakeSender()
    sendJson = fakeSender.sendJson
    tagger = new PhotoTagger(fakeSender.sender)
  })

  it('sends the full name and returns the ID from createTag', async () => {
    sendJson.mockResolvedValue([{ id: 'tag-1', value: 'cullgull/2026-12/trams' }])

    const tagId = await tagger.createTag('cullgull/2026-12/trams')

    expect(sendJson.mock.calls).toEqual([
      ['PUT', '/api/tags', { tags: ['cullgull/2026-12/trams'] }],
    ])
    expect(tagId).toBe('tag-1')
  })

  it('returns what changed and what was refused, and no duplicate, from tagPhotos', async () => {
    sendJson.mockResolvedValue([
      { id: 'a', success: true },
      { id: 'b', success: false, error: 'duplicate' },
      { id: 'c', success: false, error: 'no_permission' },
    ])

    const change = await tagger.tagPhotos('tag-1', ['a', 'b', 'c'])

    expect(sendJson.mock.calls).toEqual([
      ['PUT', '/api/tags/tag-1/assets', { ids: ['a', 'b', 'c'] }],
    ])
    expect(change).toEqual({
      changedIds: ['a'],
      refusals: [{ photoId: 'c', reason: 'no_permission' }],
    })
  })

  it('returns what changed, and no photo not found, from untagPhotos', async () => {
    sendJson.mockResolvedValue([
      { id: 'a', success: true },
      { id: 'b', success: false, error: 'not_found' },
    ])

    const change = await tagger.untagPhotos('tag-1', ['a', 'b'])

    expect(sendJson.mock.calls).toEqual([['DELETE', '/api/tags/tag-1/assets', { ids: ['a', 'b'] }]])
    expect(change).toEqual({ changedIds: ['a'], refusals: [] })
  })
})
