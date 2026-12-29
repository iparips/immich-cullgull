import { useState } from 'react'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { WeeklyPicks } from '../../../wire/models/weekly-picks'
import { PicksDraft } from './picks-draft'

/** The draft is null until the screenshots are read. Shows those the user has not excluded. */
export function usePicksDraft(sent: readonly Photo[], weeklyPicks: WeeklyPicks | null) {
  const [changed, setChanged] = useState<PicksDraft | null>(null)
  const draft = changed ?? (weeklyPicks && PicksDraft.start(weeklyPicks))
  const screenshots = sent.filter(({ id }) => !draft?.excludedIds.includes(id))
  return { draft, changeDraft: setChanged, screenshots }
}
