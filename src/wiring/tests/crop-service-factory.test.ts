// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { ImmichRequestSender } from '../../immich'
import { CropServiceFactory } from '../crop-service-factory'

describe('CropServiceFactory', () => {
  describe('build', () => {
    it('builds a service that reads a photo through the sender given', async () => {
      const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
      const sendJson = vi.spyOn(sender, 'sendJson').mockRejectedValue(new Error('Immich said no'))

      const reading = CropServiceFactory.build(sender).readStart('photo-1')

      await expect(reading).rejects.toThrow('Immich said no')
      expect(sendJson.mock.calls).toEqual([['GET', '/api/assets/photo-1']])
    })
  })
})
