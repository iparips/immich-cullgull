// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import type { LimitsRefresher } from '../../accounts'
import { AlbumGroups } from '../../immich/models/album-groups'
import { PixelfedError } from '../../pixelfed'
import { aFoundGroup } from '../../testUtils/a-found-photo'
import type { AlbumImporter } from '../album-importer'
import { GroupRefresher } from '../group-refresher'

const album = { id: 'album-1', name: 'Lisbon' }

describe('GroupRefresher', () => {
  const importer = {
    importAlbum: vi.fn<AlbumImporter['importAlbum']>(),
    importChosen: vi.fn<AlbumImporter['importChosen']>(),
  }
  const limits = { refresh: vi.fn<LimitsRefresher['refresh']>() }
  const refresher = new GroupRefresher(
    importer as unknown as AlbumImporter,
    limits as unknown as LimitsRefresher,
  )
  const imported = new AlbumGroups(
    [aFoundGroup(), aFoundGroup({ tagName: 'cullgull/2026-12/boats', photos: [] })],
    [],
    [],
  )

  beforeEach(() => {
    vi.resetAllMocks()
    limits.refresh.mockResolvedValue(null)
  })

  it('imports the album and returns what it counted from choose', async () => {
    importer.importAlbum.mockResolvedValue(imported)

    const outcome = await refresher.choose(album)

    expect(importer.importAlbum).toHaveBeenCalledWith(album)
    expect(outcome).toEqual({ groupCount: 2, photoCount: 1, limitsError: null })
  })

  it('returns what it counted and the error when refresh cannot read the limits', async () => {
    const error = new PixelfedError('Could not reach pixelfed.example.', null)
    limits.refresh.mockResolvedValue(error)
    importer.importChosen.mockResolvedValue(imported)

    const outcome = await refresher.refresh()

    expect(outcome).toEqual({ groupCount: 2, photoCount: 1, limitsError: error })
  })

  it('throws and reads no limits when the import fails', async () => {
    const error = new ImmichError('Immich answered 500', 500)
    importer.importChosen.mockRejectedValue(error)

    await expect(refresher.refresh()).rejects.toThrow(error)

    expect(limits.refresh).not.toHaveBeenCalled()
  })
})
