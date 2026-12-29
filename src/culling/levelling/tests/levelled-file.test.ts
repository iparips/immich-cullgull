// @vitest-environment node
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { CropFrame, PhotoTurn } from '../../cropping'
import { aCropDetails } from '../../testUtils/a-crop-details'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { LevelledFile } from '../levelled-file'

describe('LevelledFile', () => {
  describe('make', () => {
    const size = { width: 40, height: 30 }
    const details = aCropDetails({
      photo: aPhoto({ fileName: 'IMG_0001.HEIC' }),
      tags: ['sunset', 'pick'],
    })
    const make = async () => {
      const picture = await sharp({ create: { ...size, channels: 3, background: 'green' } })
        .png()
        .toBuffer()
      const level = {
        picture: new Uint8Array(picture).buffer,
        wholeSize: size,
        turn: new PhotoTurn(false, 0),
        frame: CropFrame.cover(size),
      }
      return LevelledFile.make(details, level, ['pick'])
    }

    it('returns the cropped name, and a JPEG with the tags but for those left out', async () => {
      const { fileName, jpeg } = await make()

      const { format, xmp } = await sharp(jpeg).metadata()
      expect(fileName).toBe('IMG_0001-cropped.jpg')
      expect(format).toBe('jpeg')
      expect(xmp?.toString()).toContain('<rdf:Seq><rdf:li>sunset</rdf:li></rdf:Seq>')
    })

    it('gives two files of one photo different bytes', async () => {
      const [one, other] = await Promise.all([make(), make()])

      expect(one.jpeg).not.toEqual(other.jpeg)
    })
  })
})
