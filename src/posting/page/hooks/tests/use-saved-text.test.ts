import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSavedText } from '../use-saved-text'

describe('useSavedText', () => {
  const saveFn = vi.fn<(text: string) => Promise<void>>()
  const renderText = () => renderHook(() => useSavedText(saveFn))
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
  const hidePage = () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  }

  beforeEach(() => {
    vi.useFakeTimers()
    saveFn.mockReset()
    saveFn.mockResolvedValue()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('saves once, half a second after the last key', async () => {
    const { result } = renderText()
    expect(result.current.state).toEqual({ kind: 'untouched' })

    act(() => result.current.save('T'))
    await wait(499)
    act(() => result.current.save('Tr'))
    await wait(499)
    expect(saveFn).not.toHaveBeenCalled()
    expect(result.current.state).toEqual({ kind: 'waiting' })
    await wait(1)

    expect(saveFn.mock.calls).toEqual([['Tr']])
    expect(result.current.state).toEqual({ kind: 'saved' })
  })

  describe('leaving', () => {
    const leave = {
      flush: ({ result }: ReturnType<typeof renderText>) => act(() => result.current.flush()),
      unmount: (rendered: ReturnType<typeof renderText>) => rendered.unmount(),
      'hiding the page': () => act(hidePage),
      'closing the page': () => act(() => void window.dispatchEvent(new Event('pagehide'))),
    }

    it.each(Object.entries(leave))('saves at once, and only once, on %s', async (_, leaveFn) => {
      const rendered = renderText()
      act(() => rendered.result.current.save('Tram'))

      leaveFn(rendered)

      expect(saveFn.mock.calls).toEqual([['Tram']])
      await wait(500)
      expect(saveFn).toHaveBeenCalledOnce()
    })

    it.each(Object.entries(leave))('saves nothing on %s when nothing was typed', (_, leaveFn) => {
      leaveFn(renderText())

      expect(saveFn).not.toHaveBeenCalled()
    })

    it('saves nothing yet when the page is shown again', () => {
      const { result } = renderText()
      act(() => result.current.save('Tram'))

      act(() => void document.dispatchEvent(new Event('visibilitychange')))

      expect(saveFn).not.toHaveBeenCalled()
    })
  })

  it('says why a save failed, and saves again on the next key', async () => {
    saveFn.mockRejectedValueOnce(new Error('Something went wrong.'))
    const { result } = renderText()

    act(() => result.current.save('T'))
    await wait(500)
    expect(result.current.state).toEqual({ kind: 'failed', reason: 'Something went wrong.' })
    act(() => result.current.save('Tr'))
    await wait(500)

    expect(saveFn).toHaveBeenLastCalledWith('Tr')
    expect(result.current.state).toEqual({ kind: 'saved' })
  })

  it('tries a failed save again on leaving the box', async () => {
    saveFn.mockRejectedValueOnce(new Error('Something went wrong.'))
    const { result } = renderText()
    act(() => result.current.save('Tram'))
    await wait(500)

    act(() => result.current.flush())
    await wait(0)

    expect(saveFn.mock.calls).toEqual([['Tram'], ['Tram']])
    expect(result.current.state).toEqual({ kind: 'saved' })
  })

  it('sends the newer text alone when an older save fails after it was typed', async () => {
    const first = Promise.withResolvers<void>()
    saveFn.mockReturnValueOnce(first.promise)
    const { result } = renderText()
    act(() => result.current.save('T'))
    await wait(500)
    act(() => result.current.save('Tr'))

    first.reject(new Error('Something went wrong.'))
    await wait(500)

    expect(saveFn.mock.calls).toEqual([['T'], ['Tr']])
  })

  it('stays waiting when a slow first save answers after a second has started', async () => {
    const first = Promise.withResolvers<void>()
    saveFn.mockReturnValueOnce(first.promise).mockReturnValueOnce(new Promise(() => {}))
    const { result } = renderText()
    act(() => result.current.save('T'))
    await wait(500)
    act(() => result.current.save('Tr'))
    await wait(500)

    first.resolve()
    await wait(0)

    expect(saveFn).toHaveBeenCalledTimes(2)
    expect(result.current.state).toEqual({ kind: 'waiting' })
  })
})
