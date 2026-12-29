// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { AssetTrasher } from '../asset-trasher'
import { aFakeSender } from '../../../shared/testUtils/fake-immich'

describe('AssetTrasher', () => {
  it('returns what Immich reports from isTrashOn', async () => {
    const { sender, sendJson } = aFakeSender()
    sendJson.mockResolvedValue({ trash: true, map: false })

    const isTrashOn = await new AssetTrasher(sender).isTrashOn()

    expect(sendJson).toHaveBeenCalledWith('GET', '/api/server/features')
    expect(isTrashOn).toBe(true)
  })

  it('sends the IDs and never sends force from trash', async () => {
    const { sender, sendJson } = aFakeSender()
    sendJson.mockResolvedValue(undefined)

    await new AssetTrasher(sender).trash(['photo-1', 'photo-2'])

    expect(sendJson.mock.calls).toEqual([
      ['DELETE', '/api/assets', { ids: ['photo-1', 'photo-2'] }],
    ])
  })

  it('names the photos to restore, since Immich would otherwise restore its whole trash', async () => {
    const { sender, sendJson } = aFakeSender()
    sendJson.mockResolvedValue({ count: 1 })

    await new AssetTrasher(sender).restore(['photo-1'])

    expect(sendJson.mock.calls).toEqual([
      ['POST', '/api/trash/restore/assets', { ids: ['photo-1'] }],
    ])
  })
})
