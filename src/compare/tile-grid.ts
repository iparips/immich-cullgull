import { PhotoPlacement } from './photo-placement'
import type { Size } from './size'

export class TileGrid {
  /** The number of columns that draws the photos largest. */
  static getColumnCount(photos: readonly Size[], area: Size): number {
    const bases = photos.map((_, index) => {
      const columns = index + 1
      const rows = Math.ceil(photos.length / columns)
      const tile = { width: area.width / columns, height: area.height / rows }
      return PhotoPlacement.getBaseLongEdge(photos, tile)
    })
    return bases.indexOf(Math.max(...bases)) + 1
  }
}
