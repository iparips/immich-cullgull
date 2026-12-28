import { PhotoFilter } from '../../../culling'
import { TIMELINE_ID } from '../../../wire/models/timeline'

/** Which photos the grid lists, and whether by month. */
export class GridArrangement {
  constructor(
    readonly filter: PhotoFilter = new PhotoFilter(),
    readonly isByMonth = false,
  ) {}

  /** The timeline spans years, so it starts by month. An album seldom does. */
  static start(albumId: string): GridArrangement {
    return new GridArrangement(new PhotoFilter(), albumId === TIMELINE_ID)
  }

  setFilter(filter: PhotoFilter): GridArrangement {
    return new GridArrangement(filter, this.isByMonth)
  }

  toggleByMonth(): GridArrangement {
    return new GridArrangement(this.filter, !this.isByMonth)
  }

  /** Back to all when only the unpicked show, and otherwise to the unpicked. */
  toggleUnpicked(): GridArrangement {
    return this.setFilter(this.filter.setMark(this.filter.mark === 'unpicked' ? 'all' : 'unpicked'))
  }
}
