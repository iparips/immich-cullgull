import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../testUtils/a-posts-api'
import { useAlbums } from '../use-albums'

const anAlbum = (name: string) => ({ id: name, name, photoCount: 1, createdAt: '2026-05-01' })

describe('useAlbums', () => {
  it('gives the albums by name', async () => {
    const fake = aPostsApi()
    fake.listAlbums.mockResolvedValue([anAlbum('Porto'), anAlbum('Lisbon')])

    const { result } = renderHook(() => useAlbums(fake.api))

    await waitFor(() =>
      expect(result.current.albums.map(({ name }) => name)).toEqual(['Lisbon', 'Porto']),
    )
  })

  it('says why they could not be read', async () => {
    const fake = aPostsApi()
    fake.listAlbums.mockRejectedValue(new Error('Could not reach Immich.'))

    const { result } = renderHook(() => useAlbums(fake.api))

    await waitFor(() => expect(result.current.failure).toBe('Could not reach Immich.'))
  })
})
