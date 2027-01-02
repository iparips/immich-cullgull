// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'
import { DescriptionReader } from '../description-reader'

describe('DescriptionReader', () => {
  describe('readDescription', () => {
    it('gives the description of the photo', async () => {
      const { sender, sendJson } = aFakeSender()
      sendJson.mockResolvedValue({ exifInfo: { description: 'A ferry' } })

      const description = await new DescriptionReader(sender).readDescription('a')

      expect(sendJson).toHaveBeenCalledWith('GET', '/api/assets/a')
      expect(description).toBe('A ferry')
    })

    it.each([{}, { exifInfo: null }, { exifInfo: { description: ' ' } }])(
      'gives null when the answer is %j',
      async (answer) => {
        const { sender, sendJson } = aFakeSender()
        sendJson.mockResolvedValue(answer)

        expect(await new DescriptionReader(sender).readDescription('a')).toBeNull()
      },
    )
  })
})
