import { type DecodedPhoto, LayerChooser, PhotoPlacement, type Viewport } from '../../compare'

// Immich's usual preview, used only until the image arrives and says its own size.
const EXPECTED_PREVIEW_WIDTH = 1440

/** The stacked versions of one photo in its tile, of which one shows at a time. */
export class TileLayers {
  constructor(
    private readonly preview: HTMLImageElement,
    private readonly decoded: DecodedPhoto | null,
    private readonly placement: PhotoPlacement,
  ) {}

  /** Writes only transforms and visibility, which the browser applies without redrawing. */
  paint(viewport: Viewport, pixelRatio: number): void {
    const neededWidth = this.placement.getDrawnWidth(viewport) * pixelRatio
    const chosen = LayerChooser.choose(neededWidth, this.preview.naturalWidth, this.decoded)
    const previewWidth = this.preview.naturalWidth || EXPECTED_PREVIEW_WIDTH
    this.preview.style.width = `${previewWidth}px`
    this.place(this.preview, previewWidth, viewport, chosen === 'preview')
    if (!this.decoded) return
    const { half, full } = this.decoded
    this.place(half, half.width, viewport, chosen === 'half')
    this.place(full, full.width, viewport, chosen === 'full')
  }

  private place(layer: HTMLElement, width: number, viewport: Viewport, isVisible: boolean): void {
    Object.assign(layer.style, {
      transform: this.placement.getTransform(viewport, width),
      visibility: isVisible ? 'visible' : 'hidden',
    })
  }
}
