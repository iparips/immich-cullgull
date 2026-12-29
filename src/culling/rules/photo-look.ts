import type { Photo } from '../../shared/wire/models/photo'

/**
 * How far apart two photos may be and still look alike. Measured on real photos, it joins about
 * half of those taken seconds apart, and very few unrelated ones. Those would risk a wrong delete.
 */
const MOST_ALIKE_DISTANCE = 0.1

const LIGHTNESS_SIZE = 7
const COLOUR_SIZE = 3
const COLOUR_BOOST = 1.25
/** Over a whole photo, the square of a wave averages about half that of a flat amount. */
const AVERAGE_WEIGHT = Math.SQRT2

/** The rough colours and shapes of a photo, read from its thumbhash (evanw.github.io/thumbhash). */
export class PhotoLook {
  private constructor(private readonly amounts: readonly number[]) {}

  /** Null without a thumbhash. */
  static build({ thumbhash }: Photo): PhotoLook | null {
    if (thumbhash === null) return null
    const bytes = Uint8Array.from(atob(thumbhash), (char) => char.charCodeAt(0))
    return new PhotoLook(PhotoLook.readAmounts(bytes))
  }

  isLike(other: PhotoLook): boolean {
    const squares = this.amounts.map((amount, index) => (amount - other.amounts[index]) ** 2)
    return Math.sqrt(squares.reduce((sum, square) => sum + square, 0)) <= MOST_ALIKE_DISTANCE
  }

  private static readAmounts(bytes: Uint8Array): number[] {
    const averages = bytes[0] | (bytes[1] << 8) | (bytes[2] << 16)
    const scales = bytes[3] | (bytes[4] << 8)
    const hasAlpha = averages >> 23 === 1
    const longSide = hasAlpha ? 5 : LIGHTNESS_SIZE
    const shortSide = Math.max(COLOUR_SIZE, scales & 7)
    const [width, height] = scales >> 15 ? [longSide, shortSide] : [shortSide, longSide]
    const waves = PhotoLook.iterateWaves(bytes.subarray(hasAlpha ? 6 : 5))
    const readColour = (scale: number) =>
      PhotoLook.readChannel(waves, COLOUR_SIZE, COLOUR_SIZE, (scale / 63) * COLOUR_BOOST)
    return [
      ((averages & 63) / 63) * AVERAGE_WEIGHT,
      (((averages >> 6) & 63) / 31.5 - 1) * AVERAGE_WEIGHT,
      (((averages >> 12) & 63) / 31.5 - 1) * AVERAGE_WEIGHT,
      ...PhotoLook.readChannel(waves, width, height, ((averages >> 18) & 31) / 31),
      ...readColour((scales >> 3) & 63),
      ...readColour((scales >> 9) & 63),
    ]
  }

  /** Each wave at a fixed place, whatever the photo's shape, and 0 for those it does not have. */
  private static readChannel(
    waves: Iterator<number, unknown>,
    width: number,
    height: number,
    scale: number,
  ): number[] {
    return Array.from({ length: LIGHTNESS_SIZE ** 2 }, (_, index) => {
      const [x, y] = [index % LIGHTNESS_SIZE, Math.floor(index / LIGHTNESS_SIZE)]
      const isStored = index > 0 && y < height && x * height < width * (height - y)
      return isStored ? PhotoLook.readNext(waves) * scale : 0
    })
  }

  /** 0 once a short thumbhash runs out. */
  private static readNext(waves: Iterator<number, unknown>): number {
    const next = waves.next()
    return next.done ? 0 : next.value
  }

  /** Two to a byte, the low half first, each from -1 to 1. */
  private static iterateWaves(bytes: Uint8Array): Iterator<number, unknown> {
    return [...bytes].flatMap((byte) => [(byte & 15) / 7.5 - 1, (byte >> 4) / 7.5 - 1]).values()
  }
}
