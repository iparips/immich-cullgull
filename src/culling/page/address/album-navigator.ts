import type { AlbumNavigation } from '../hooks/address/use-page-address'
import type { GridArrangement } from '../hooks/grid/grid-arrangement'

/** Where each button and key inside an album leads. */
export class AlbumNavigator {
  constructor(private readonly navigation: AlbumNavigation) {}

  showGrid(): void {
    this.navigation.push(this.navigation.address.moveToGrid())
  }

  showGroup(groupId: string): void {
    this.navigation.push(this.navigation.address.moveToGroup(groupId))
  }

  /** One photo fills the window, and more show side by side. */
  showPhotos(photoIds: readonly string[]): void {
    const { address, push } = this.navigation
    const isOne = photoIds.length === 1
    push(isOne ? address.moveToPhoto(photoIds[0]) : address.moveToComparison(photoIds))
  }

  showWeeklyPicks(): void {
    this.navigation.push(this.navigation.address.moveToWeeklyPicks())
  }

  arrange(arrangement: GridArrangement): void {
    this.navigation.push(this.navigation.address.arrange(arrangement))
  }

  /** Adds no step, unless no photo is left to compare, and then the grid shows. */
  changeCompared(photoIds: readonly string[]): void {
    const { address, replace } = this.navigation
    if (photoIds.length === 0) this.showGrid()
    else replace(address.moveToComparison(photoIds))
  }

  /** Does nothing once another view shows, such as when a delete ends late. */
  closeView(): void {
    const { address, step, pushFrom } = this.navigation
    pushFrom(step, address.moveToGrid())
  }
}
