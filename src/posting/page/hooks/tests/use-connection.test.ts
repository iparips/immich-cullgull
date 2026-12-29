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

  it('stops connecting once the sign-in has started, since Back can bring the page back', async () => {
    const { result } = await renderConnection(aPostsApi())

    act(() => result.current.connect('pixelfed.example'))
    expect(result.current.isConnecting).toBe(true)

    await waitFor(() => expect(result.current.isConnecting).toBe(false))
  })

  it("shows the server's message when the connection cannot be read", async () => {
    const fake = aPostsApi()
    fake.readConnection.mockRejectedValue(new Error('Something went wrong.'))

    const { result } = renderHook(() => useConnection(fake.api, vi.fn()))

    await waitFor(() => expect(result.current.failure).toBe('Something went wrong.'))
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
