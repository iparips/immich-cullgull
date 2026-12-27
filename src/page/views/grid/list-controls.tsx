import { useMemo } from 'react'
import type { PhotoOrder } from '../../../culling'
import type { CullSession } from '../../session/cull-session'

export interface ListControlsProps {
  session: CullSession
  /** Null when every year shows. */
  year: number | null
  onYearChange: (year: number | null) => void
}

/** Chooses which year's photos the grid lists, and in what order. */
export function ListControls({ session, year, onYearChange }: ListControlsProps) {
  const { album } = session.state
  const counts = useMemo(() => album.getYearCounts(), [album])
  const sortPhotos = (order: PhotoOrder) => session.update((state) => state.sortPhotos(order))
  return (
    <>
      <select
        aria-label="Year"
        value={year ?? ''}
        onChange={({ target }) => onYearChange(target.value === '' ? null : Number(target.value))}
      >
        <option value="">All years</option>
        {/* Kept once its last photo is deleted, so that the grid does not widen to every year. */}
        {year !== null && !counts.has(year) && <option value={year}>{year} (0)</option>}
        {[...counts].map(([other, count]) => (
          <option key={other} value={other}>
            {other} ({count})
          </option>
        ))}
      </select>
      <select
        aria-label="Sort photos"
        value={album.order}
        onChange={({ target }) => sortPhotos(target.value as PhotoOrder)}
      >
        <option value="oldest">Oldest first</option>
        <option value="newest">Newest first</option>
      </select>
    </>
  )
}
