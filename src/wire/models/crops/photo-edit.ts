import type { PixelArea } from './crop-start'

/** One step of an edit, as Immich takes and gives it. */
export type PhotoEdit =
  | { action: 'crop'; parameters: PixelArea }
  | { action: 'rotate'; parameters: { angle: number } }
  | { action: 'mirror'; parameters: { axis: 'horizontal' | 'vertical' } }
