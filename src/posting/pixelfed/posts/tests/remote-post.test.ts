// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { RemotePost } from '../models/remote-post'

const server = 'https://pixelfed.example'
const json = {
  id: '77',
  url: 'https://pixelfed.example/p/ada/77',
  created_at: '2027-01-02T10:00:00+01:00',
  media_attachments: [{ id: '5' }, { id: 6 }],
}

describe('RemotePost', () => {
  describe('read', () => {
    it('gives the ID, link and time of a post, and the IDs of its photos as text', () => {
      expect(RemotePost.read(json, server)).toEqual({
        id: '77',
        url: 'https://pixelfed.example/p/ada/77',
        createdAt: '2027-01-02T09:00:00.000Z',
        mediaIds: ['5', '6'],
      })
    })

    it.each([[[]], [null], [{ ...json, id: undefined }], [{ ...json, id: '' }]])(
      'returns null when the answer has no ID: %j',
      (answer) => {
        expect(RemotePost.read(answer, server)).toBeNull()
      },
    )

    it.each(['javascript:alert(1)', 'not a link', undefined])(
      "gives the server's address when the link is not http or https: %s",
      (url) => {
        expect(RemotePost.read({ ...json, url }, server)?.url).toBe(server)
      },
    )

    it.each(['yesterday', undefined])('gives null for a time it cannot read: %s', (time) => {
      expect(RemotePost.read({ ...json, created_at: time }, server)?.createdAt).toBeNull()
    })

    it.each([[undefined], [{}], [[{ id: '5' }, {}]], [[null]]])(
      'gives null for the photos when it is no list of photos with IDs: %j',
      (photos) => {
        const post = RemotePost.read({ ...json, media_attachments: photos }, server)

        expect(post?.mediaIds).toBeNull()
      },
    )
  })
})
