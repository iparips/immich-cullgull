// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { PhotoEdit } from '../../../wire/models/crops/photo-edit'
import { ImmichError } from '../../../../shared/immich'
import { aFakeSender } from '../../../../shared/testUtils/fake-immich'
import { EditRepository } from '../edit-repository'

const PATH = '/api/assets/photo-1/edits'
const EDITS: PhotoEdit[] = [
  { action: 'crop', parameters: { x: 1, y: 2, width: 3, height: 4 } },
  { action: 'rotate', parameters: { angle: 90 } },
]

describe('EditRepository', () => {
  let fake: ReturnType<typeof aFakeSender>
  let repository: EditRepository
  const refuse = (status: number, reason: string | null = null) =>
    fake.sendJson.mockRejectedValue(new ImmichError(`Immich answered ${status}`, status, reason))

  beforeEach(() => {
    fake = aFakeSender()
    fake.sendJson.mockResolvedValue(undefined)
    repository = new EditRepository(fake.sender)
  })

  describe('read', () => {
    it('returns the edits without their IDs', async () => {
      const edits = EDITS.map((edit, index) => ({ id: `edit-${index}`, ...edit }))
      fake.sendJson.mockResolvedValue({ assetId: 'photo-1', edits })

      expect(await repository.read('photo-1')).toEqual(EDITS)
      expect(fake.sendJson.mock.calls).toEqual([['GET', PATH]])
    })

    it('names the permission that is missing', async () => {
      refuse(403)

      await expect(repository.read('photo-1')).rejects.toThrow('The API key lacks asset.edit.get.')
    })
  })

  describe('replace', () => {
    it('puts the edits in the order given', async () => {
      await repository.replace('photo-1', EDITS)

      expect(fake.sendJson.mock.calls).toEqual([['PUT', PATH, { edits: EDITS }]])
    })

    it('deletes them all for an empty list', async () => {
      await repository.replace('photo-1', [])

      expect(fake.sendJson.mock.calls).toEqual([['DELETE', PATH]])
    })

    it.each([
      ['its reason', 'Asset is a live photo', 'Asset is a live photo'],
      ['that there is none', null, 'it did not say why'],
    ])('gives %s when Immich refuses the crop', async (_, reason, text) => {
      refuse(400, reason)

      const refusal = repository.replace('photo-1', EDITS).catch((error: unknown) => error)

      expect(await refusal).toMatchObject({
        message: `Immich refused the crop: ${text}.`,
        status: 400,
      })
    })

    it.each([
      ['asset.edit.create', EDITS],
      ['asset.edit.delete', []],
    ])('names %s when it is missing', async (permission, edits) => {
      refuse(403)

      await expect(repository.replace('photo-1', edits)).rejects.toThrow(
        `The API key lacks ${permission}.`,
      )
    })

    it.each([new ImmichError('Immich answered 500', 500), new TypeError('A bug')])(
      'passes on %s as it is',
      async (error) => {
        fake.sendJson.mockRejectedValue(error)

        await expect(repository.replace('photo-1', EDITS)).rejects.toBe(error)
      },
    )
  })
})
