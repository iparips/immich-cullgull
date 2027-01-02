import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useQueueOrder } from '../use-queue-order'

describe('useQueueOrder', () => {
  const renderOrder = (startIds: readonly number[] = [1, 2, 3]) => {
    const { promise, resolve } = Promise.withResolvers<void>()
    const saveFn = vi.fn<(ids: readonly number[]) => Promise<void>>().mockReturnValue(promise)
    const { result, rerender } = renderHook(({ ids }) => useQueueOrder(ids, saveFn), {
      initialProps: { ids: startIds },
    })
    const finish = () =>
      act(async () => {
        resolve()
        await promise
      })
    const readIds = () => result.current.postIds
    return { saveFn, result, finish, readIds, show: (ids: readonly number[]) => rerender({ ids }) }
  }
  const dragOver = (postId: number) =>
    act(() => void fireEvent.pointerMove(document.getElementById(`row-${postId}`) as Element))
  const drop = () => act(() => void fireEvent.pointerUp(window))

  beforeEach(() => {
    const rows = [1, 2, 3].map((id) => `<p id="row-${id}" data-post-id="${id}"></p>`)
    document.body.innerHTML = rows.join('')
  })
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('shows the order as a group is dragged, and saves it once at the end', () => {
    const { saveFn, result, readIds } = renderOrder()
    act(() => result.current.startDrag('1'))

    dragOver(2)
    dragOver(3)
    expect(readIds()).toEqual([2, 3, 1])
    expect(saveFn).not.toHaveBeenCalled()
    drop()

    expect(saveFn).toHaveBeenCalledExactlyOnceWith([2, 3, 1])
    expect(readIds()).toEqual([2, 3, 1])
  })

  it('saves the last move of a drag that ends before the page shows it', () => {
    const { saveFn, result } = renderOrder()
    act(() => result.current.startDrag('1'))

    act(() => {
      fireEvent.pointerMove(document.getElementById('row-2') as Element)
      fireEvent.pointerMove(document.getElementById('row-3') as Element)
      fireEvent.pointerUp(window)
    })

    expect(saveFn).toHaveBeenCalledExactlyOnceWith([2, 3, 1])
  })

  it('saves nothing when the group is back at its place', () => {
    const { saveFn, result } = renderOrder()
    act(() => result.current.startDrag('1'))

    dragOver(2)
    dragOver(2)
    drop()

    expect(saveFn).not.toHaveBeenCalled()
  })

  it('saves each step from the keyboard, from the order of the one before', () => {
    const { saveFn, result } = renderOrder()

    act(() => result.current.move(1, 1))
    act(() => result.current.move(1, 2))

    expect(saveFn.mock.calls).toEqual([[[2, 1, 3]], [[2, 3, 1]]])
  })

  it("shows the server's order again once a save is done", async () => {
    const { result, finish, readIds } = renderOrder()
    act(() => result.current.move(1, 2))

    await finish()

    expect(readIds()).toEqual([1, 2, 3])
  })

  it('leaves out a group that left meanwhile, and puts a new one last', () => {
    const { result, show, readIds } = renderOrder()
    act(() => result.current.startDrag('3'))
    dragOver(1)

    show([1, 3, 4])

    expect(readIds()).toEqual([3, 1, 4])
  })
})
