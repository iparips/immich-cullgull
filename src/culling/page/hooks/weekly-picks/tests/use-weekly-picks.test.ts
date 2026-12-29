import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { someWeeklyPicks } from '../../../../testUtils/weekly-picks'
import type { WeeklyPicks } from '../../../../wire/models/weekly-picks'
import { useWeeklyPicks } from '../use-weekly-picks'

const screenshots = [aPhoto({ id: 'a' }), aPhoto({ id: 'b' })]

describe('useWeeklyPicks', () => {
  let fake: ReturnType<typeof aPageApi>
  let answers: PromiseWithResolvers<WeeklyPicks>[]

  const open = () => renderHook(() => useWeeklyPicks(fake.api, screenshots))
  const settle = (actFn: () => void) =>
    act(() => {
      actFn()
      return Promise.resolve()
    })

  beforeEach(() => {
    fake = aPageApi()
    answers = []
    fake.readWeeklyPicks.mockImplementation(() => {
      const answer = Promise.withResolvers<WeeklyPicks>()
      answers.push(answer)
      return answer.promise
    })
  })

  it('gives neither picks nor a failure while reading', () => {
    const { result } = open()

    expect(fake.readWeeklyPicks).toHaveBeenCalledWith(screenshots, expect.any(AbortSignal))
    expect(result.current).toMatchObject({ weeklyPicks: null, failure: null })
  })

  it('gives the picks once read', async () => {
    const { result } = open()
    const weeklyPicks = someWeeklyPicks()

    await settle(() => answers[0].resolve(weeklyPicks))

    expect(result.current).toMatchObject({ weeklyPicks, failure: null })
  })

  it("gives the server's message when it refuses", async () => {
    const { result } = open()

    await settle(() => answers[0].reject(new Error('Mistral said no')))

    expect(result.current).toMatchObject({ weeklyPicks: null, failure: 'Mistral said no' })
  })

  it('clears the failure and sends the same screenshots again on tryAgain', async () => {
    const { result } = open()
    await settle(() => answers[0].reject(new Error('Mistral said no')))

    act(() => result.current.tryAgain())

    expect(result.current.failure).toBeNull()
    expect(fake.readWeeklyPicks.mock.calls.map(([sent]) => sent)).toEqual([
      screenshots,
      screenshots,
    ])
  })

  it.each([
    ['an answer', () => answers[0].resolve(someWeeklyPicks())],
    ['a refusal', () => answers[0].reject(new Error('aborted'))],
  ])('aborts the request on closing, and ignores %s after that', async (_, arriveFn) => {
    const { result, unmount } = open()
    const before = result.current

    unmount()
    await settle(arriveFn)

    expect(fake.readWeeklyPicks.mock.calls[0][1].aborted).toBe(true)
    expect(result.current).toBe(before)
  })
})
