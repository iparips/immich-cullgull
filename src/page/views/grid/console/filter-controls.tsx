import { useMemo } from 'react'
import type { CullAlbum, MarkFilter, Orientation, PhotoFilter } from '../../../../culling'
import { ChoiceSelect } from './choice-select'

const MARKS: readonly { value: MarkFilter; label: string }[] = [
  { value: 'all', label: 'All marks' },
  { value: 'unpicked', label: 'Unpicked' },
  { value: 'culled', label: 'Culled' },
  { value: 'picked', label: 'Picked' },
  { value: 'starred', label: 'Starred' },
  { value: 'starred-or-picked', label: 'Starred or Picked' },
]

const ORIENTATIONS: readonly { value: Orientation | ''; label: string }[] = [
  { value: '', label: 'All orientations' },
  { value: 'landscape', label: 'Landscape' },
  { value: 'portrait', label: 'Portrait' },
]

interface FilterControlsProps {
  album: CullAlbum
  filter: PhotoFilter
  onFilter: (filter: PhotoFilter) => void
}

/** Chooses which photos the grid lists. */
export function FilterControls({ album, filter, onFilter }: FilterControlsProps) {
  const years = useMemo(() => buildYearChoices(album, filter.year), [album, filter.year])
  return (
    <>
      <ChoiceSelect
        label="Year"
        value={String(filter.year ?? '')}
        choices={years}
        onChoose={(year) => onFilter(filter.setYear(year === '' ? null : Number(year)))}
      />
      <ChoiceSelect
        label="Photos to show"
        value={filter.mark}
        choices={MARKS}
        onChoose={(mark) => onFilter(filter.setMark(mark))}
      />
      <ChoiceSelect
        label="Orientation"
        value={filter.orientation ?? ''}
        choices={ORIENTATIONS}
        onChoose={(value) => onFilter(filter.setOrientation(value === '' ? null : value))}
      />
    </>
  )
}

/** The chosen year stays once its last photo is deleted, so that the grid does not widen to all. */
function buildYearChoices(album: CullAlbum, chosen: number | null) {
  const counts = album.getYearCounts()
  const emptied = chosen !== null && !counts.has(chosen) ? [[chosen, 0]] : []
  const years = [...emptied, ...counts].map(([year, count]) => ({
    value: String(year),
    label: `${year} (${count})`,
  }))
  return [{ value: '', label: 'All years' }, ...years]
}
