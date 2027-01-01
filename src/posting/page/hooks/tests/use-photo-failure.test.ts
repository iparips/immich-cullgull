import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../testUtils/a-posts-api'
import { usePhotoFailure } from '../use-photo-failure'

describe('usePhotoFailure', () => {
  const renderFailure = (reason: string | null) => {
    const fake = aPostsApi()
    fake.readPhotoFailure.mockResolvedValue(reason)
    const rendered = renderHook(({ key }) => usePhotoFailure(fake.api, key), {
      initialProps: { key: 'key-1' },
    })
    return { ...rendered, readPhotoFailure: fake.readPhotoFailure }
  }

  it('asks for the reason only once a picture has failed', async () => {
    const { result, readPhotoFailure } = renderFailure('Immich has no preview yet.')
    expect(readPhotoFailure).not.toHaveBeenCalled()
    expect(result.current.failure).toBeNull()

    act(() => result.current.reportError())

    await waitFor(() => expect(result.current.failure).toBe('Immich has no preview yet.'))
    expect(readPhotoFailure).toHaveBeenCalledWith('key-1')
  })

  it('says to reload the page when the server has no reason', async () => {
    const { result } = renderFailure(null)

    act(() => result.current.reportError())

    await waitFor(() =>
      expect(result.current.failure).toBe('The picture did not load. Reload the page.'),
    )
  })

  it('forgets the failure when the key is a new one', async () => {
    const { result, rerender } = renderFailure('Immich has no preview yet.')
    act(() => result.current.reportError())
    await waitFor(() => expect(result.current.failure).not.toBeNull())

    rerender({ key: 'key-2' })

    expect(result.current.failure).toBeNull()
  })
})
