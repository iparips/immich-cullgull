import type { MarkFilter } from '../../../culling'

/** Which photos the grid lists. */
export class GridArrangement {
  constructor(
    readonly filter: MarkFilter = 'all',
    /** The only year shown, or null for every year. */
    readonly year: number | null = null,
  ) {}

  setFilter(filter: MarkFilter): GridArrangement {
    return new GridArrangement(filter, this.year)
  }

  setYear(year: number | null): GridArrangement {
    return new GridArrangement(this.filter, year)
  }

  /** Back to all when only the unpicked show, and otherwise to the unpicked. */
  toggleUnpicked(): GridArrangement {
    return this.setFilter(this.filter === 'unpicked' ? 'all' : 'unpicked')
  }
}
