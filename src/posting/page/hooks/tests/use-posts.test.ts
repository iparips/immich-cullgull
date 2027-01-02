import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../testUtils/a-posts-api'
import { aGroupView, aPhotoView, aPostsView } from '../../../testUtils/a-posts-view'
import type { PostsView } from '../../../wire/models/posts-view'
import { usePosts } from '../use-posts'
import { usePostsView } from '../use-posts-view'

describe('usePosts', () => {
  const renderPosts = async (view: PostsView) => {
    const fake = aPostsApi({}, view)
    const { result, rerender } = renderHook(() => usePosts(fake.api))
    await waitFor(() => expect(result.current.view).not.toBeNull())
    return { fake, result, rerender }
  }

  it('reads the view once', async () => {
    const view = aPostsView({ groups: [aGroupView()] })
    const { fake, result, rerender } = await renderPosts(view)

    rerender()

    expect(fake.readPosts).toHaveBeenCalledOnce()
    expect(result.current.view).toEqual(view)
  })

  it('says why the view could not be read', async () => {
    const fake = aPostsApi()
    fake.readPosts.mockRejectedValue(new Error('Something went wrong.'))

    const { result } = renderHook(() => usePosts(fake.api))

    await waitFor(() => expect(result.current.failure).toBe('Something went wrong.'))
  })

  it('keeps what was typed while a refresh ran', async () => {
    const photos = [aPhotoView({ assetId: 'a' })]
    const { fake, result } = await renderPosts(aPostsView({ groups: [aGroupView({ photos })] }))
    const { promise, resolve } = Promise.withResolvers<PostsView>()
    fake.refresh.mockReturnValue(promise)

    act(() => result.current.refresh())
    expect(result.current.isReading).toBe(true)
    act(() => result.current.typeCaption(12, 'Typed'))
    act(() => result.current.typeAltText(12, 'a', 'A tram'))
    await act(async () => {
      resolve(aPostsView({ groups: [aGroupView({ name: 'read again', photos })] }))
      await promise
    })

    const typedPhotos = [{ ...photos[0], altText: 'A tram' }]
    expect(result.current.view?.groups).toEqual([
      aGroupView({ name: 'read again', caption: 'Typed', photos: typedPhotos }),
    ])
  })

  it('shows the view given to showView, with what was typed laid over it', async () => {
    const { result } = await renderPosts(aPostsView({ groups: [aGroupView()] }))
    act(() => result.current.typeCaption(12, 'Typed'))

    act(() => result.current.showView(aPostsView({ groups: [aGroupView({ name: 'changed' })] })))

    expect(result.current.view?.groups).toEqual([aGroupView({ name: 'changed', caption: 'Typed' })])
  })

  it('keeps the groups and says why when a refresh fails, until the next one', async () => {
    const view = aPostsView({ groups: [aGroupView()] })
    const { fake, result } = await renderPosts(view)
    fake.refresh.mockRejectedValueOnce(new Error('Could not reach Immich.'))

    act(() => result.current.refresh())
    await waitFor(() => expect(result.current.failure).toBe('Could not reach Immich.'))
    expect(result.current.view).toEqual(view)

    act(() => result.current.refresh())
    expect(result.current.failure).toBeNull()
    await waitFor(() => expect(result.current.isReading).toBe(false))
  })
})

describe('usePostsView', () => {
  it('changes the newest view from updateView, and nothing before there is one', async () => {
    const fake = aPostsApi({}, aPostsView({ readAt: 'first' }))
    const { result } = renderHook(() => usePostsView(fake.api))
    const { updateView } = result.current
    act(() => updateView(() => aPostsView({ readAt: 'too early' })))
    expect(result.current.view).toBeNull()
    await waitFor(() => expect(result.current.view?.readAt).toBe('first'))

    act(() => result.current.showView(aPostsView({ readAt: 'newest' })))
    act(() => updateView((view) => ({ ...view, limitsWarning: 'changed' })))

    expect(result.current.view).toEqual(aPostsView({ readAt: 'newest', limitsWarning: 'changed' }))
  })
})
