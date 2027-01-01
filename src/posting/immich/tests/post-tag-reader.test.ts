// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'
import { TagPattern } from '../../rules'
import { PostTagReader } from '../post-tag-reader'

describe('PostTagReader', () => {
  it('returns the tag cullgull and the tags under it from readTags', async () => {
    const { sender, sendJson } = aFakeSender()
    const names = ['cullgull', 'cullgull/a', 'cullgull/a/one', 'cullgulls', 'pick']
    sendJson.mockResolvedValue(names.map((value) => ({ id: `id of ${value}`, value, name: 'x' })))

    const tags = await new PostTagReader(sender, new TagPattern()).readTags()

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/tags')
    expect(tags).toEqual([
      { id: 'id of cullgull', name: 'cullgull' },
      { id: 'id of cullgull/a', name: 'cullgull/a' },
      { id: 'id of cullgull/a/one', name: 'cullgull/a/one' },
    ])
  })
})
