// @vitest-environment node
import sharp, { type Sharp } from 'sharp'
import { describe, expect, it } from 'vitest'
import { CropFrame, PhotoTurn } from '../../cropping'
import { PhotoLeveller } from '../photo-leveller'

type Colour = [number, number, number]

const SIZE = { width: 400, height: 300 }
const [GREEN, RED, BLUE, YELLOW]: Colour[] = [
  [0, 160, 0],
  [200, 0, 0],
  [0, 0, 200],
  [200, 200, 0],
]
const WHITE: Colour = [255, 255, 255]
const MOST_DIFFERENCE = 12
const NO_TURN = new PhotoTurn(false, 0)

const aPicture = (colour: Colour, { width, height } = SIZE) => {
  const [r, g, b] = colour
  return sharp({ create: { width, height, channels: 3, background: { r, g, b } } })
}
const toArrayBuffer = async (image: Sharp) => new Uint8Array(await image.toBuffer()).buffer

/** Red and green above blue and yellow. */
const aFourColouredPicture = async () => {
  const quarter = { width: 200, height: 150 }
  const corners = await Promise.all(
    [GREEN, BLUE, YELLOW].map((colour) => aPicture(colour, quarter).png().toBuffer()),
  )
  const places = [
    { left: 200, top: 0 },
    { left: 0, top: 150 },
    { left: 200, top: 150 },
  ]
  const overlays = corners.map((input, index) => ({ input, ...places[index] }))
  return toArrayBuffer(aPicture(RED).composite(overlays).png())
}

/** How far any pixel is from the colour, in its worst channel. */
async function measureDifference(jpeg: Uint8Array, colour: Colour): Promise<number> {
  const { channels } = await sharp(jpeg).stats()
  const differences = channels.map(({ min, max }, index) =>
    Math.max(Math.abs(min - colour[index]), Math.abs(max - colour[index])),
  )
  return Math.max(...differences)
}

const level = (picture: ArrayBuffer, frame: CropFrame, turn = NO_TURN) =>
  PhotoLeveller.level({ picture, wholeSize: SIZE, turn, frame, xmp: '<x/>' })

describe('PhotoLeveller', () => {
  describe('level', () => {
    it.each([0.1, 2, 30, 45].flatMap((tilt) => [tilt, -tilt]))(
      'shows no background at a tilt of %d with the largest frame',
      async (tilt) => {
        const picture = await toArrayBuffer(aPicture(GREEN).png())
        const frame = CropFrame.cover(SIZE).setTilt(tilt).fitInside(SIZE)

        const jpeg = await level(picture, frame)

        expect(await measureDifference(jpeg, GREEN)).toBeLessThan(MOST_DIFFERENCE)
      },
    )

    it.each([
      ['as it is', NO_TURN, RED],
      ['flipped', new PhotoTurn(true, 0), GREEN],
      ['turned', new PhotoTurn(false, 90), BLUE],
      ['flipped and turned', new PhotoTurn(true, 90), YELLOW],
    ])('cuts out the corner at the top left of a photo %s', async (_, turn, colour) => {
      const frame = CropFrame.fromArea({ x: 0, y: 0, width: 100, height: 100 })

      const jpeg = await level(await aFourColouredPicture(), frame, turn)

      expect(await measureDifference(jpeg, colour)).toBeLessThan(MOST_DIFFERENCE)
    })

    it('flips a photo before it tilts it', async () => {
      const frame = new CropFrame(70, 60, { width: 40, height: 40 }, 30)

      const jpeg = await level(await aFourColouredPicture(), frame, new PhotoTurn(true, 0))

      expect(await measureDifference(jpeg, GREEN)).toBeLessThan(MOST_DIFFERENCE)
    })

    it("cuts a picture of half the size at half the frame's", async () => {
      const picture = await toArrayBuffer(aPicture(GREEN, { width: 200, height: 150 }).png())
      const frame = CropFrame.fromArea({ x: 100, y: 100, width: 200, height: 100 })

      const { width, height } = await sharp(await level(picture, frame)).metadata()

      expect({ width, height }).toEqual({ width: 98, height: 48 })
    })

    it('takes a file that lies on its side as upright, and says nothing of a turn', async () => {
      const lying = aPicture(GREEN, { width: 300, height: 400 }).withMetadata({ orientation: 6 })
      const picture = await toArrayBuffer(lying.jpeg())

      const jpeg = await level(picture, CropFrame.cover(SIZE))

      const { width, height, orientation } = await sharp(jpeg).metadata()
      expect({ width, height, orientation }).toEqual({ width: 398, height: 298 })
    })

    it('keeps the colour profile, and holds the XMP given', async () => {
      const picture = await toArrayBuffer(aPicture(GREEN).withIccProfile('p3').jpeg())

      const { icc, xmp } = await sharp(await level(picture, CropFrame.cover(SIZE))).metadata()

      expect(icc).toEqual((await sharp(picture).metadata()).icc)
      expect(xmp?.toString()).toContain('<x/>')
    })

    it('is white where the picture was clear', async () => {
      const clear = { r: 0, g: 0, b: 0, alpha: 0 }
      const picture = await toArrayBuffer(
        sharp({ create: { ...SIZE, channels: 4, background: clear } }).png(),
      )

      const jpeg = await level(picture, CropFrame.cover(SIZE).setTilt(5).fitInside(SIZE))

      expect(await measureDifference(jpeg, WHITE)).toBeLessThan(MOST_DIFFERENCE)
    })
  })
})
