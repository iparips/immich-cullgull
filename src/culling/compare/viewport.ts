const FURTHEST_OFFSET = 0.5

const clamp = (value: number, lowest: number, highest: number) =>
  Math.min(Math.max(value, lowest), highest)

/**
 * The zoom and position every photo in a group shares. The offset is the point of the photo at its
 * tile's centre, measured from the photo's own centre in long edges.
 */
export class Viewport {
  static readonly WHOLE_PHOTO = new Viewport(1, 0, 0)

  constructor(
    readonly zoom: number,
    readonly offsetX: number,
    readonly offsetY: number,
  ) {}

  /** Zooms with one point of the photo, in long edges from its centre, staying still on screen. */
  zoomAround(factor: number, point: { x: number; y: number }, maxZoom: number): Viewport {
    const zoom = clamp(this.zoom * factor, 1, maxZoom)
    if (zoom === 1) return Viewport.WHOLE_PHOTO
    const shrink = this.zoom / zoom
    return Viewport.buildWithinEdges(
      zoom,
      point.x - (point.x - this.offsetX) * shrink,
      point.y - (point.y - this.offsetY) * shrink,
    )
  }

  moveBy(x: number, y: number): Viewport {
    return Viewport.buildWithinEdges(this.zoom, this.offsetX + x, this.offsetY + y)
  }

  private static buildWithinEdges(zoom: number, x: number, y: number): Viewport {
    return new Viewport(
      zoom,
      clamp(x, -FURTHEST_OFFSET, FURTHEST_OFFSET),
      clamp(y, -FURTHEST_OFFSET, FURTHEST_OFFSET),
    )
  }
}
