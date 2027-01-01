// @vitest-environment node
import { randomBytes } from 'node:crypto'
import sharp, { type Sharp } from 'sharp'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImageReader, ImmichError } from '../../../shared/immich'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'
import { PostingRefusal } from '../../models/posting-refusal'
import { aCamera, aFoundPhoto } from '../../testUtils/a-found-photo'
import { PhotoPreparer } from '../photo-preparer'

const NO_LIMIT = 15_000_000
const SIZE = { width: 40, height: 20 }
const RED = { r: 200, g: 30, b: 30 }
const SECRETS = ['Secret Place', 'Secret Name', 'SN-12345', '2026:05:01', 'Secret Rights']
/** EXIF's pointer to the place, 0x8825, in either byte order, with its type. */
const GPS_TAGS = [Buffer.from([0x88, 0x25, 0, 4]), Buffer.from([0x25, 0x88, 4, 0])]
const XMP = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF
  xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about=""
  xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" photoshop:City="Secret Place"/>
  </rdf:RDF></x:xmpmeta>`

const aPicture = (size = SIZE) => sharp({ create: { ...size, channels: 3, background: RED } })
const aNoisyPicture = (side: number) =>
  sharp(randomBytes(side * side * 3), { raw: { width: side, height: side, channels: 3 } })

const aTaggedPicture = () =>
  aPicture()
    .withIccProfile('p3')
    .withXmp(XMP)
    .withExifMerge({
      IFD0: { Make: 'Another', Artist: 'Secret Name', Copyright: 'Secret Rights' },
      IFD2: { DateTimeOriginal: '2026:05:01 10:00:00', BodySerialNumber: 'SN-12345' },
      IFD3: {
        GPSLatitudeRef: 'N',
        GPSLatitude: '38/1 42/1 0/1',
        GPSAreaInformation: 'Secret Place',
      },
    })
    .jpeg()

describe('PhotoPreparer', () => {
  describe('prepare', () => {
    const imageReader = new ImageReader(aFakeSender().sender)
    const readImage = vi.spyOn(imageReader, 'readImage')
    const preparer = new PhotoPreparer(imageReader)
    const givePreview = async (picture: Sharp) => {
      const bytes = new Uint8Array(await picture.toBuffer())
      readImage.mockResolvedValue(new Response(bytes))
      return bytes
    }

    beforeEach(() => {
      readImage.mockReset()
    })

    describe('when the preview is in Display P3 and holds private details', () => {
      const camera = aCamera({ make: 'Any', model: 'Any One', iso: 200 })
      let preview: Uint8Array
      let jpeg: Buffer

      beforeEach(async () => {
        preview = await givePreview(aTaggedPicture())
        jpeg = await preparer.prepare(aFoundPhoto({ camera }), NO_LIMIT)
      })

      it('names the camera in the EXIF, and none of them anywhere in the file', async () => {
        const text = jpeg.toString('latin1')
        const { exif, xmp, iptc } = await sharp(jpeg).metadata()

        expect(SECRETS.filter((secret) => Buffer.from(preview).includes(secret))).toEqual(SECRETS)
        expect(SECRETS.filter((secret) => text.includes(secret))).toEqual([])
        expect(exif?.includes('Any One')).toBe(true)
        expect(exif?.includes('Another')).toBe(false)
        expect([xmp, iptc]).toEqual([undefined, undefined])
      })

      it('has no place in the EXIF, whose coordinates are numbers', async () => {
        const holdsGps = async (file: Uint8Array) => {
          const { exif } = await sharp(file).metadata()
          return GPS_TAGS.some((tag) => exif?.includes(tag))
        }

        expect([await holdsGps(preview), await holdsGps(jpeg)]).toEqual([true, false])
      })

      it('gives an sRGB JPEG of the same colour', async () => {
        const { format, icc, space } = await sharp(jpeg).metadata()
        const { channels } = await sharp(jpeg).stats()
        const expected = [RED.r, RED.g, RED.b]

        expect([format, space]).toEqual(['jpeg', 'srgb'])
        // The profile names itself in UTF-16.
        expect(icc?.toString('latin1').replaceAll('\0', '')).toContain('sRGB')
        channels.forEach(({ mean }, index) =>
          expect(Math.abs(mean - expected[index])).toBeLessThan(5),
        )
      })
    })

    it('turns the pixels upright, and says so, when the preview has an orientation', async () => {
      await givePreview(aPicture().withMetadata({ orientation: 6 }).jpeg())

      const jpeg = await preparer.prepare(
        aFoundPhoto({ camera: aCamera({ make: 'Any' }) }),
        NO_LIMIT,
      )

      const { width, height, orientation } = await sharp(jpeg).metadata()
      expect([width, height, orientation]).toEqual([20, 40, 1])
    })

    it('gives a file with no EXIF when Immich has no camera details', async () => {
      await givePreview(aTaggedPicture())

      const jpeg = await preparer.prepare(aFoundPhoto({ camera: aCamera() }), NO_LIMIT)

      expect((await sharp(jpeg).metadata()).exif).toBeUndefined()
    })

    it.each(['make', 'model', 'lensModel'])(
      'keeps the end of a %s that is in brackets',
      async (detail) => {
        await givePreview(aPicture().jpeg())
        const camera = aCamera({ [detail]: 'Any 35mm | A (012)' })

        const jpeg = await preparer.prepare(aFoundPhoto({ camera }), NO_LIMIT)

        expect((await sharp(jpeg).metadata()).exif?.includes('Any 35mm | A (012)\0')).toBe(true)
      },
    )

    it.each([true, false])('asks for the preview, edited: %s', async (isEdited) => {
      await givePreview(aPicture().jpeg())

      await preparer.prepare(aFoundPhoto({ assetId: 'photo-1', isEdited }), NO_LIMIT)

      expect(readImage).toHaveBeenCalledWith(
        'photo-1',
        'preview',
        isEdited,
        expect.any(AbortSignal),
      )
    })

    it('says that there is no preview yet when Immich answers 404', async () => {
      readImage.mockRejectedValue(new ImmichError('Immich answered 404', 404))

      await expect(
        preparer.prepare(aFoundPhoto({ fileName: 'tram.jpg' }), NO_LIMIT),
      ).rejects.toThrow(
        new ImmichError('Immich has no preview of tram.jpg yet. Reload the page in a while.', 404),
      )
    })

    it('lowers the quality when the file is over the limit at 90', async () => {
      await givePreview(aNoisyPicture(64).png())
      const atBest = await preparer.prepare(aFoundPhoto(), NO_LIMIT)
      await givePreview(aNoisyPicture(64).png())

      const jpeg = await preparer.prepare(aFoundPhoto(), Math.round(atBest.length * 0.9))

      expect(jpeg.length).toBeLessThanOrEqual(atBest.length * 0.9)
    })

    it('throws PostingRefusal when the file is over the limit at 60', async () => {
      await givePreview(aNoisyPicture(64).png())

      await expect(preparer.prepare(aFoundPhoto({ fileName: 'tram.jpg' }), 100)).rejects.toThrow(
        new PostingRefusal('tram.jpg is too large for this server, even at the lowest quality.'),
      )
    })
  })
})
