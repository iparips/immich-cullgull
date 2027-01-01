import { useMemo, useState } from 'react'
import { ChosenPhotos } from './chosen-photos'

type PhotoIds = readonly string[]

export interface PhotoSelection {
  selectedIds: ReadonlySet<string>
  toggle(photoId: string): void
  /** Adds every photo from the last one clicked to this one, whichever comes first. */
  selectTo(photoId: string): void
  /** Moves the end of the last range, which grows or shrinks. Starts one when it ended elsewhere. */
  moveRangeEnd(fromId: string, toId: string): void
  clear(): void
}

/** Leads from a photo that another took the place of to the one shown for it. */
export interface PhotoReplacements {
  /** The ID itself when nothing replaced it. */
  find(photoId: string): string
}

interface SelectionPorts {
  startSelectedIds: PhotoIds
  /** A photo that took a selected one's place is selected too. Left out where none is replaced. */
  replacedPhotos?: PhotoReplacements
}

/** The photos selected in the grid. One that leaves the grid is no longer selected. */
export function usePhotoSelection(photoIds: PhotoIds, ports: SelectionPorts): PhotoSelection {
  const [chosen, setChosen] = useState(() => new ChosenPhotos(new Set(ports.startSelectedIds)))
  const selectedIds = useSelectedIds(chosen.ids, photoIds, ports.replacedPhotos)
  const selected = new ChosenPhotos(selectedIds, chosen.lastRange)
  return {
    selectedIds,
    toggle: (photoId) => setChosen(selected.toggle(photoId)),
    selectTo: (photoId) => setChosen(selected.selectTo(photoIds, photoId)),
    moveRangeEnd: (fromId, toId) => setChosen(selected.moveRangeEnd(photoIds, fromId, toId)),
    clear: () => setChosen(new ChosenPhotos(new Set())),
  }
}

function useSelectedIds(
  chosenIds: Iterable<string>,
  photoIds: PhotoIds,
  replacedPhotos?: PhotoReplacements,
): ReadonlySet<string> {
  return useMemo(() => {
    const shownIds = [...chosenIds].map((id) => replacedPhotos?.find(id) ?? id)
    return keepListed(new Set(shownIds), photoIds)
  }, [chosenIds, photoIds, replacedPhotos])
}

function keepListed(chosenIds: ReadonlySet<string>, photoIds: readonly string[]): Set<string> {
  return new Set(photoIds.filter((id) => chosenIds.has(id)))
}
