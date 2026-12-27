import { cleanup, render, screen } from '@testing-library/react'
import { beforeEach, afterEach, describe, expect, it } from 'vitest'
import { aPageApi } from '../../../testUtils/a-page-api'
import { aPhoto } from '../../../testUtils/a-photo'
import { AlbumView } from '../album-view'

const album = { id: 'album-1', name: 'Beach Holiday', photoCount: 1 }

describe('AlbumView', () => {
  let fake: ReturnType<typeof aPageApi>

  beforeEach(() => {
    fake = aPageApi()
    fake.readAlbum.mockResolvedValue({
      photos: [aPhoto({ fileName: 'IMG_0001.jpg' })],
      pickedIds: [],
      lookedAtIds: [],
      isTrashOn: true,
      fullSizePixelBudget: 9,
    })
    fake.readOtherAlbumNames.mockResolvedValue({})
  })

  afterEach(cleanup)

  it('shows the photos once they are read', async () => {
    render(<AlbumView api={fake.api} album={album} />)

    expect(screen.getByText('Reading photos')).toBeTruthy()
    expect(await screen.findByAltText('IMG_0001.jpg')).toBeTruthy()
  })

  it("shows the session's message", async () => {
    fake.readAlbum.mockRejectedValue(new Error('Immich said no'))

    render(<AlbumView api={fake.api} album={album} />)

    expect((await screen.findByRole('alert')).textContent).toBe(
      'The album could not be opened. Immich said no',
    )
  })
})
