import { useEffect, useState } from 'react'
import type { PageApi } from '../../../page-api'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { WeeklyPicks } from '../../../wire/models/weekly-picks'

/** Reads on opening, and again on tryAgain. Both values are null while reading. */
export function useWeeklyPicks(api: PageApi, screenshots: readonly Photo[]) {
  const [weeklyPicks, setWeeklyPicks] = useState<WeeklyPicks | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    api.readWeeklyPicks(screenshots, signal).then(
      (answer) => !signal.aborted && setWeeklyPicks(answer),
      (error: Error) => !signal.aborted && setFailure(error.message),
    )
    return () => controller.abort()
  }, [api, screenshots, attempt])

  const tryAgain = () => {
    setFailure(null)
    setAttempt(attempt + 1)
  }
  return { weeklyPicks, failure, tryAgain }
}
