import type { DecodedPhoto } from './decoded-photo'

export type Layer = 'preview' | 'half' | 'full'

export class LayerChooser {
  /** The smallest version wide enough to look sharp, or else the widest there is. */
  static choose(neededWidth: number, previewWidth: number, decoded: DecodedPhoto | null): Layer {
    if (!decoded || neededWidth <= previewWidth) return 'preview'
    // A tight memory limit, or a photo of unknown size, can open narrower than its preview.
    if (decoded.full.width <= previewWidth) return 'preview'
    return neededWidth <= decoded.half.width ? 'half' : 'full'
  }
}
