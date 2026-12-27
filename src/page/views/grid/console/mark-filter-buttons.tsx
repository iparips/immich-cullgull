import type { MarkFilter } from '../../../../culling'

const FILTERS: readonly { filter: MarkFilter; label: string }[] = [
  { filter: 'all', label: 'All' },
  { filter: 'unpicked', label: 'Unpicked (R)' },
  { filter: 'picked', label: 'Picked' },
  { filter: 'culled', label: 'Culled' },
]

interface MarkFilterButtonsProps {
  current: MarkFilter
  onChoose: (filter: MarkFilter) => void
}

/** Buttons rather than a select, which would keep the keys to itself once clicked. */
export function MarkFilterButtons({ current, onChoose }: MarkFilterButtonsProps) {
  return (
    <div className="mark-filter" role="group" aria-label="Photos to show">
      {FILTERS.map(({ filter, label }) => (
        <button key={filter} aria-pressed={filter === current} onClick={() => onChoose(filter)}>
          {label}
        </button>
      ))}
    </div>
  )
}
