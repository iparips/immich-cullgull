// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { AddableAlbumReader } from '../addable-album-reader'
import { aFakeSender } from '../../../../shared/testUtils/fake-immich'

const anAlbum = (id: string, assetCount = 5) => ({ id, albumName: `Name of ${id}`, assetCount })

type Role = 'owner' | 'editor' | 'viewer'

const DATES = { createdAt: '2026-05-01T10:00:00.000Z', updatedAt: '2026-06-01T10:00:00.000Z' }

const anAlbumWith = (id: string, members: [userId: string, role: Role][]) => ({
  ...anAlbum(id),
  ...DATES,
  albumUsers: members.map(([userId, role]) => ({ user: { id: userId }, role })),
})

describe('AddableAlbumReader', () => {
  let sendJson: ReturnType<typeof aFakeSender>['sendJson']
  let reader: AddableAlbumReader

  beforeEach(() => {
    const fakeSender = aFakeSender()
    sendJson = fakeSender.sendJson
    reader = new AddableAlbumReader(fakeSender.sender)
  })

  describe('listAddableOf', () => {
    it("returns the user's albums and those they may edit, and no other", async () => {
      const own = anAlbumWith('own', [['me', 'owner']])
      const editable = anAlbumWith('editable', [
        ['ann', 'owner'],
        ['me', 'editor'],
      ])
      const viewable = anAlbumWith('viewable', [
        ['ann', 'owner'],
        ['me', 'viewer'],
      ])
      sendJson.mockResolvedValue([own, editable, viewable])

      const albums = await reader.listAddableOf('photo-1', 'me')

      expect(sendJson.mock.calls).toEqual([['GET', '/api/albums?assetId=photo-1']])
      expect(albums).toEqual([
        { id: 'own', name: 'Name of own' },
        { id: 'editable', name: 'Name of editable' },
      ])
    })
  })

  describe('listAddable', () => {
    const OWNED = anAlbumWith('owned', [['me', 'owner']])

    const listIds = async (owned: unknown[], shared: unknown[]) => {
      sendJson.mockResolvedValueOnce(owned).mockResolvedValueOnce(shared)
      return (await reader.listAddable()).map(({ id }) => id)
    }

    it('returns the owned and the shared albums with their dates and photo counts', async () => {
      const shared = anAlbumWith('shared', [
        ['ann', 'owner'],
        ['me', 'editor'],
      ])
      sendJson.mockResolvedValueOnce([OWNED]).mockResolvedValueOnce([shared])

      const albums = await reader.listAddable()

      expect(sendJson.mock.calls).toEqual([
        ['GET', '/api/albums?isOwned=true'],
        ['GET', '/api/albums?isOwned=false'],
      ])
      expect(albums).toEqual([
        { id: 'owned', name: 'Name of owned', photoCount: 5, ...DATES },
        { id: 'shared', name: 'Name of shared', photoCount: 5, ...DATES },
      ])
    })

    it('returns an owned album when its other member is a viewer', async () => {
      const owned = anAlbumWith('owned', [
        ['me', 'owner'],
        ['ann', 'viewer'],
      ])

      expect(await listIds([owned], [])).toEqual(['owned'])
    })

    it('returns a shared album when the user is an editor and another a viewer', async () => {
      const shared = anAlbumWith('shared', [
        ['ann', 'owner'],
        ['bob', 'viewer'],
        ['me', 'editor'],
      ])

      expect(await listIds([OWNED], [shared])).toEqual(['owned', 'shared'])
    })

    it('leaves out a shared album when the user is a viewer and another an editor', async () => {
      const shared = anAlbumWith('shared', [
        ['ann', 'owner'],
        ['bob', 'editor'],
        ['me', 'viewer'],
      ])

      expect(await listIds([OWNED], [shared])).toEqual(['owned'])
    })

    it('goes by whether any member is an editor when the user owns no album', async () => {
      const withEditor = anAlbumWith('with-editor', [
        ['ann', 'owner'],
        ['bob', 'editor'],
      ])
      const onlyViewers = anAlbumWith('only-viewers', [
        ['ann', 'owner'],
        ['bob', 'viewer'],
      ])

      expect(await listIds([], [withEditor, onlyViewers])).toEqual(['with-editor'])
    })
  })
})
