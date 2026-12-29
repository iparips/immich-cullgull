import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { aPostsApi } from '../../../testUtils/a-posts-api'
import { useConnection } from '../use-connection'

describe('useConnection', () => {
  const renderConnection = async (fake: ReturnType<typeof aPostsApi>) => {
    const onApprove = vi.fn()
    const { result } = renderHook(() => useConnection(fake.api, onApprove))
    await waitFor(() => expect(result.current.view).not.toBeNull())
    return { result, onApprove }
  }

  it('goes to the approval once the sign-in has started', async () => {
    const fake = aPostsApi()
    const { promise, resolve } = Promise.withResolvers<void>()
    fake.startSignIn.mockReturnValue(promise)
    const { result, onApprove } = await renderConnection(fake)

    act(() => result.current.connect('pixelfed.example'))
    expect(result.current.isConnecting).toBe(true)
    expect(onApprove).not.toHaveBeenCalled()
    await act(() => {
      resolve()
      return promise
    })

    expect(fake.startSignIn).toHaveBeenCalledWith('pixelfed.example')
    expect(onApprove).toHaveBeenCalledOnce()
  })

  it("shows the server's message and stops connecting when the sign-in cannot start", async () => {
    const fake = aPostsApi()
    fake.startSignIn.mockRejectedValue(new Error('Could not reach pixelfed.example.'))
    const { result, onApprove } = await renderConnection(fake)

    act(() => result.current.connect('pixelfed.example'))
    await waitFor(() => expect(result.current.isConnecting).toBe(false))

    expect(onApprove).not.toHaveBeenCalled()
    expect(result.current.failure).toBe('Could not reach pixelfed.example.')
  })
})
