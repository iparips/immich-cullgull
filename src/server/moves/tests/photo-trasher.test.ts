// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { PhotoTrasher } from '../photo-trasher'
import { aFakeImmich } from '../../tests/fakes'

it('restores in batches of up to 500 from PhotoTrasher.restore', async () => {
  const immich = aFakeImmich()
  const restore = vi.spyOn(immich.assetTrasher, 'restore').mockResolvedValue()
  const photoIds = Array.from({ length: 700 }, (_, index) => `photo-${index}`)

  await new PhotoTrasher(immich.assetTrasher, immich.albumReader).restore(photoIds)

  expect(restore.mock.calls).toEqual([[photoIds.slice(0, 500)], [photoIds.slice(500)]])
})
