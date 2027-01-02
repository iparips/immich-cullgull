// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../../testUtils/fake-pixelfed'
import { PixelfedSession } from '../../models/pixelfed-session'
import { PixelfedError } from '../../pixelfed-error'
import { MediaUploader } from '../media-uploader'
import { UploadFile } from '../models/upload-file'

const session = new PixelfedSession('https://pixelfed.example', 'a-token')

describe('MediaUploader', () => {
  describe('upload', () => {
    const { sender, sendJson } = aFakePixelfed()
    const uploader = new MediaUploader(sender)
    const readForm = () => sendJson.mock.calls[0][1].body as FormData

    beforeEach(() => {
      sendJson.mockReset().mockResolvedValue({ id: '5' })
    })

    it('sends the JPEG under its name with its description, and returns the media ID', async () => {
      const file = new UploadFile('photo-1.jpg', Buffer.from('a picture'), 'A tram')

      const mediaId = await uploader.upload(session, file)

      expect(sendJson).toHaveBeenCalledExactlyOnceWith(session, {
        method: 'POST',
        path: '/api/v2/media',
        body: expect.any(FormData),
        timeoutMs: 120_000,
      })
      const sent = readForm().get('file') as File
      expect([sent.name, sent.type, await sent.text()]).toEqual([
        'photo-1.jpg',
        'image/jpeg',
        'a picture',
      ])
      expect(readForm().get('description')).toBe('A tram')
      expect(mediaId).toBe('5')
    })

    it('sends no description when the alt text is blank', async () => {
      await uploader.upload(session, new UploadFile('photo-1.jpg', Buffer.from('a'), ' \n'))

      expect([...readForm().keys()]).toEqual(['file'])
    })

    it.each([[[]], [null]])('throws when the answer has no ID: %j', async (answer) => {
      sendJson.mockResolvedValue(answer)
      const file = new UploadFile('photo-1.jpg', Buffer.from('a'), '')

      await expect(uploader.upload(session, file)).rejects.toThrow(PixelfedError)
    })
  })
})
