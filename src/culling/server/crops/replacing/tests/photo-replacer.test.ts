// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropDetails } from '../../../../testUtils/a-crop-details'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { CropRefusal } from '../../crop-refusal'
import { PhotoReplacer } from '../photo-replacer'
import { UnknownOutcome } from '../unknown-outcome'
import { A_FRAME, aCropSource, aFakeReplacingImmich, buildReplacerParts } from './fakes'

const ALBUMS = [{ id: 'album-1', name: 'Coast' }]
const FILE = { fileName: 'a-cropped.jpg', jpeg: new Uint8Array([1]) }
const LEFT = 'a-cropped.jpg was uploaded and is still in Immich.'
const FAILURE = new Error('It broke.')
const ORIGINAL_PHOTO = aPhoto({ id: 'photo-1', isFavourite: true })
const NEW_PHOTO = aPhoto({ id: 'photo-2' })
const ORIGINAL = {
  photoId: 'photo-1',
  albums: ALBUMS,
  isFavourite: true,
  mark: 'picked',
} as const

function aReplacer() {
  const { maker, newPhotos, copier, retirer } = buildReplacerParts(aFakeReplacingImmich())
  const details = aCropDetails({ photo: NEW_PHOTO })
  return {
    replacer: new PhotoReplacer(maker, newPhotos, copier, retirer),
    make: vi.spyOn(maker, 'make').mockResolvedValue(FILE),
    upload: vi.spyOn(newPhotos, 'upload').mockResolvedValue('photo-2'),
    waitUntilRead: vi.spyOn(newPhotos, 'waitUntilRead').mockResolvedValue(details),
    discard: vi.spyOn(newPhotos, 'discard').mockResolvedValue(''),
    requireTrash: vi.spyOn(newPhotos, 'requireTrash').mockResolvedValue(),
    trash: vi.spyOn(newPhotos, 'trash').mockResolvedValue(),
    read: vi.spyOn(newPhotos, 'read').mockResolvedValue(ORIGINAL_PHOTO),
    copy: vi.spyOn(copier, 'copy').mockResolvedValue(ALBUMS),
    retire: vi.spyOn(retirer, 'retire').mockResolvedValue(null),
    reinstate: vi.spyOn(retirer, 'reinstate').mockResolvedValue([]),
  }
}

describe('PhotoReplacer', () => {
  let fake: ReturnType<typeof aReplacer>

  beforeEach(() => {
    fake = aReplacer()
  })

  describe('save', () => {
    const source = aCropSource({ photo: ORIGINAL_PHOTO })
    const save = () => fake.replacer.save(source, A_FRAME, 'picked')

    it('returns the new photo, with what undoes it', async () => {
      const outcome = await save()

      expect(fake.make.mock.calls).toEqual([[source, A_FRAME]])
      expect(fake.upload.mock.calls).toEqual([[FILE, source.details]])
      expect(fake.waitUntilRead.mock.calls).toEqual([['photo-2', source.details]])
      expect(fake.copy.mock.calls).toEqual([[source.details, 'photo-2', 'picked']])
      expect(fake.retire.mock.calls).toEqual([['photo-1', ALBUMS]])
      expect(outcome).toEqual({
        photo: NEW_PHOTO,
        undo: { kind: 'replacement', original: ORIGINAL },
        failure: null,
      })
    })

    it('changes the original only once the new photo has its albums and marks', async () => {
      await save()

      expect(fake.waitUntilRead).toHaveBeenCalledBefore(fake.copy)
      expect(fake.copy).toHaveBeenCalledBefore(fake.retire)
    })

    it.each(['make', 'upload'] as const)('discards nothing when %s fails', async (step) => {
      fake[step].mockRejectedValue(FAILURE)

      await expect(save()).rejects.toBe(FAILURE)
      expect(fake.discard).not.toHaveBeenCalled()
    })

    it.each(['waitUntilRead', 'copy', 'retire'] as const)(
      'discards the new photo, and throws the same reason, when %s fails',
      async (step) => {
        fake[step].mockRejectedValue(FAILURE)

        await expect(save()).rejects.toBe(FAILURE)
        expect(fake.discard.mock.calls).toEqual([['photo-2', 'a-cropped.jpg']])
      },
    )

    it('adds that the photo is still in Immich when discarding fails', async () => {
      fake.copy.mockRejectedValue(FAILURE)
      fake.discard.mockResolvedValue(LEFT)

      await expect(save()).rejects.toEqual(new CropRefusal(`It broke. ${LEFT}`))
    })

    it('keeps the new photo, and says so, when the original may be archived', async () => {
      const unknown = new UnknownOutcome()
      fake.retire.mockRejectedValue(unknown)

      await expect(save()).rejects.toEqual(new CropRefusal(`${unknown.message} ${LEFT}`))
      expect(fake.discard).not.toHaveBeenCalled()
    })

    it('returns the new photo with the failure when the original is not tidied up', async () => {
      fake.retire.mockResolvedValue('Not all of it.')

      expect(await save()).toMatchObject({ photo: NEW_PHOTO, failure: 'Not all of it.' })
    })
  })

  describe('undo', () => {
    const undo = () => fake.replacer.undo('photo-2', ORIGINAL)

    it('brings the original back, then trashes the new photo', async () => {
      const undone = await undo()

      expect(fake.reinstate.mock.calls).toEqual([[ORIGINAL]])
      expect(fake.trash.mock.calls).toEqual([['photo-2']])
      expect(fake.read.mock.calls).toEqual([['photo-1']])
      expect(fake.reinstate).toHaveBeenCalledBefore(fake.trash)
      expect(undone).toEqual({ photo: ORIGINAL_PHOTO, failure: null })
    })

    it('changes nothing when the trash is off', async () => {
      fake.requireTrash.mockRejectedValue(FAILURE)

      await expect(undo()).rejects.toBe(FAILURE)
      expect(fake.reinstate).not.toHaveBeenCalled()
      expect(fake.trash).not.toHaveBeenCalled()
    })

    it('keeps the new photo when the original cannot be brought back', async () => {
      fake.reinstate.mockRejectedValue(FAILURE)

      await expect(undo()).rejects.toBe(FAILURE)
      expect(fake.trash).not.toHaveBeenCalled()
    })

    it('names the albums that are gone', async () => {
      fake.reinstate.mockResolvedValue(['Coast', 'Trees'])

      expect(await undo()).toEqual({
        photo: ORIGINAL_PHOTO,
        failure: 'Crop undone, but these albums did not take the original back: Coast, Trees.',
      })
    })

    it('says that the new photo stays when it cannot be trashed', async () => {
      fake.trash.mockRejectedValue(FAILURE)

      expect(await undo()).toEqual({
        photo: ORIGINAL_PHOTO,
        failure: "Crop undone, but the new photo could not be moved to Immich's trash. It broke.",
      })
    })
  })
})
