import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { anAccountView, aServerLimits } from '../../../../testUtils/a-pixelfed-account'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import { aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
import { usePosts } from '../../use-posts'
import { usePublishing } from '../use-publishing'

describe('usePublishing', () => {
  it('builds a request of the account and the screen, without the photos past the limit', () => {
    const photos = ['a', 'b', 'c'].map((id) =>
      aPhotoView({ assetId: id, altText: `alt ${id}`, preparedKey: `key-${id}` }),
    )
    const group = aGroupView({ caption: 'Trams', photos })
    const { api } = aPostsApi()
    const limits = aServerLimits({ maxPhotos: 2 })
    const { result } = renderHook(() => usePublishing(usePosts(api), group, limits))

    const request = result.current.buildRequest(anAccountView())

    expect(request).toEqual({
      username: 'ada',
      server: 'pixelfed.example',
      caption: 'Trams',
      photos: [
        { assetId: 'a', altText: 'alt a', preparedKey: 'key-a' },
        { assetId: 'b', altText: 'alt b', preparedKey: 'key-b' },
      ],
    })
  })
})
