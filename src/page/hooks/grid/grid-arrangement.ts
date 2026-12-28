import type { MarkFilter } from '../../../culling'
import { TIMELINE_ID } from '../../../wire/models/timeline'

/** Which photos the grid lists, and whether by month. */
export class GridArrangement {
  constructor(
    readonly filter: MarkFilter = 'all',
    /** The only year shown, or null for every year. */
    readonly year: number | null = null,
    readonly isByMonth = false,
  ) {}

  /** The timeline spans years, so it starts by month. An album seldom does. */
  static start(albumId: string): GridArrangement {
    return new GridArrangement('all', null, albumId === TIMELINE_ID)
  }

  setFilter(filter: MarkFilter): GridArrangement {
    return new GridArrangement(filter, this.year, this.isByMonth)
  }

  setYear(year: number | null): GridArrangement {
    return new GridArrangement(this.filter, year, this.isByMonth)
  }

  toggleByMonth(): GridArrangement {
    return new GridArrangement(this.filter, this.year, !this.isByMonth)
  }

  /** Back to all when only the unpicked show, and otherwise to the unpicked. */
  toggleUnpicked(): GridArrangement {
    return this.setFilter(this.filter === 'unpicked' ? 'all' : 'unpicked')
  }
}
