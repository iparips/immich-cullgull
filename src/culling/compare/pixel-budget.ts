import type { Size } from './size'

const countPixels = ({ width, height }: Size) => width * height

export class PixelBudget {
  /** The size to open each photo at, so that together they stay within the budget. */
  static allocate(photos: readonly Size[], budget: number): Size[] {
    const share = PixelBudget.getShare(photos.map(countPixels), budget)
    return photos.map((photo) => PixelBudget.shrinkToShare(photo, share))
  }

  /** An even share, raised by what photos smaller than it leave over. */
  private static getShare(pixelCounts: number[], budget: number): number {
    const smallestFirst = pixelCounts.toSorted((a, b) => a - b)
    return smallestFirst.reduce(
      ({ share, left }, pixels, index) => {
        if (pixels > share) return { share, left }
        const photosAfter = smallestFirst.length - index - 1
        const remaining = left - pixels
        return { share: photosAfter > 0 ? remaining / photosAfter : Infinity, left: remaining }
      },
      { share: budget / smallestFirst.length, left: budget },
    ).share
  }

  private static shrinkToShare(photo: Size, share: number): Size {
    if (countPixels(photo) <= share) return { width: photo.width, height: photo.height }
    const scale = Math.sqrt(share / countPixels(photo))
    return {
      width: Math.max(1, Math.floor(photo.width * scale)),
      height: Math.max(1, Math.floor(photo.height * scale)),
    }
  }
}
