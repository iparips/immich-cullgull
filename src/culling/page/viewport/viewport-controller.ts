import { type FullSizeLoader, Viewport } from '../../compare'
import type { Photo } from '../../../shared/wire/models/photo'
import { TileLayout } from './tile-layout'

/** Holds the group's one Viewport, and paints it to every tile at most once per frame. */
export class ViewportController {
  private viewport = Viewport.WHOLE_PHOTO
  private layout: TileLayout | null = null
  private frame: number | null = null
  private measureFn: (() => TileLayout | null) | null = null

  showPhotos(area: HTMLElement, photos: readonly Photo[], loader: FullSizeLoader): void {
    this.measureFn = () => TileLayout.measure(area, photos, loader)
    this.layOut()
  }

  layOut(): void {
    this.layout = this.measureFn?.() ?? null
    this.schedulePaint()
  }

  zoomBy(factor: number): void {
    this.zoomAround(factor, { x: 0, y: 0 })
  }

  /** The point stays still. It is in CSS pixels from the centre of its tile. */
  zoomAround(factor: number, point: { x: number; y: number }): void {
    if (!this.layout) return
    const { zoom, offsetX, offsetY } = this.viewport
    const longEdge = this.layout.baseLongEdge * zoom
    const photoPoint = { x: offsetX + point.x / longEdge, y: offsetY + point.y / longEdge }
    this.show(this.viewport.zoomAround(factor, photoPoint, this.layout.maxZoom))
  }

  /** Moves the photos by CSS pixels. */
  moveBy(x: number, y: number): void {
    if (!this.layout) return
    const longEdge = this.layout.baseLongEdge * this.viewport.zoom
    this.show(this.viewport.moveBy(-x / longEdge, -y / longEdge))
  }

  reset(): void {
    this.show(Viewport.WHOLE_PHOTO)
  }

  schedulePaint(): void {
    this.frame ??= requestAnimationFrame(() => {
      this.frame = null
      this.layout?.paint(this.viewport)
    })
  }

  stop(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame)
  }

  private show(viewport: Viewport): void {
    this.viewport = viewport
    this.schedulePaint()
  }
}
