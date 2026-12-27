import type { Size } from './size'
import type { Viewport } from './viewport'

const MOST_SCREEN_PIXELS_PER_PHOTO_PIXEL = 2

const getLongEdge = ({ width, height }: Size) => Math.max(width, height)

/** Where one photo is drawn in its tile. Every photo in a group shares the base long edge. */
export class PhotoPlacement {
  constructor(
    private readonly photo: Size,
    private readonly tile: Size,
    private readonly baseLongEdge: number,
  ) {}

  /** The longest long edge, in CSS pixels, that still fits every photo whole in its tile. */
  static getBaseLongEdge(photos: readonly Size[], tile: Size): number {
    const fits = photos.map(
      (photo) =>
        getLongEdge(photo) * Math.min(tile.width / photo.width, tile.height / photo.height),
    )
    return Math.min(...fits)
  }

  static getMaxZoom(photos: readonly Size[], baseLongEdge: number, pixelRatio: number): number {
    const largest = Math.max(...photos.map(getLongEdge))
    return Math.max(1, (MOST_SCREEN_PIXELS_PER_PHOTO_PIXEL * largest) / (baseLongEdge * pixelRatio))
  }

  /** A CSS transform for a layer that many pixels wide, with its origin at the top left. */
  getTransform(viewport: Viewport, layerWidth: number): string {
    const drawnWidth = this.getDrawnWidth(viewport)
    const drawnHeight = (drawnWidth * this.photo.height) / this.photo.width
    const longEdge = this.baseLongEdge * viewport.zoom
    const x = (this.tile.width - drawnWidth) / 2 - viewport.offsetX * longEdge
    const y = (this.tile.height - drawnHeight) / 2 - viewport.offsetY * longEdge
    return `translate(${x}px, ${y}px) scale(${drawnWidth / layerWidth})`
  }

  /** In CSS pixels. */
  getDrawnWidth(viewport: Viewport): number {
    return (this.baseLongEdge * viewport.zoom * this.photo.width) / getLongEdge(this.photo)
  }
}
