import { PhotoFilter } from '../../culling'
import { GridArrangement } from '../hooks/grid/grid-arrangement'

const MONTH_VALUES = new Map([
  ['on', true],
  ['off', false],
])

/** The grid's arrangement as the parameters that end an address. */
export class GridSearch {
  static parse(search: string, albumId: string): GridArrangement {
    const params = new URLSearchParams(search)
    const filter = PhotoFilter.parse(
      params.get('show'),
      params.get('year'),
      params.get('orientation'),
    )
    const isByMonth = MONTH_VALUES.get(params.get('month') ?? '')
    return new GridArrangement(filter, isByMonth ?? GridArrangement.start(albumId).isByMonth)
  }

  /** Empty when it is as the album starts. */
  static format({ filter, isByMonth }: GridArrangement, albumId: string): string {
    const params = new URLSearchParams()
    if (filter.mark !== 'all') params.set('show', filter.mark)
    if (filter.year !== null) params.set('year', GridSearch.formatYear(filter.year))
    if (filter.orientation !== null) params.set('orientation', filter.orientation)
    const isAsStarted = isByMonth === GridArrangement.start(albumId).isByMonth
    if (!isAsStarted) params.set('month', isByMonth ? 'on' : 'off')
    return params.size > 0 ? `?${params}` : ''
  }

  /** Four digits, or parse would not read it back. */
  private static formatYear(year: number): string {
    return String(year).padStart(4, '0')
  }
}
