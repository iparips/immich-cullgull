import { type FullSizeLoader, PhotoPlacement, TileGrid, type Viewport } from '../../compare'
import type { Photo } from '../../../shared/wire/models/photo'
import { TileLayers } from './tile-layers'

/** The tiles of one group as last measured. Measure again after anything changes their size. */
export class TileLayout {
  private constructor(
    private readonly tiles: readonly TileLayers[],
    readonly baseLongEdge: number,
    readonly maxZoom: number,
  ) {}

  /** Null when there is nothing to lay out. */
  static measure(
    area: HTMLElement,
    photos: readonly Photo[],
    loader: FullSizeLoader,
  ): TileLayout | null {
    TileLayout.setColumns(area, photos)
    const stages = [...area.querySelectorAll<HTMLElement>('.stage')]
    const tile = stages[0]?.getBoundingClientRect()
    if (!tile?.width || !tile.height) return null
    const base = PhotoPlacement.getBaseLongEdge(photos, tile)
    const tiles = photos.map((photo, index) => {
      const preview = stages[index].querySelector('img') as HTMLImageElement
      const placement = new PhotoPlacement(photo, tile, base)
      return new TileLayers(preview, loader.getDecoded(photo.id), placement)
    })
    const maxZoom = PhotoPlacement.getMaxZoom(photos, base, window.devicePixelRatio)
    return new TileLayout(tiles, base, maxZoom)
  }

  paint(viewport: Viewport): void {
    this.tiles.forEach((tile) => tile.paint(viewport, window.devicePixelRatio))
  }

  private static setColumns(area: HTMLElement, photos: readonly Photo[]): void {
    const columnCount = TileGrid.getColumnCount(photos, area.getBoundingClientRect())
    area.style.setProperty('--columns', String(columnCount))
  }
}
