// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../shared/server'
import { CropBodies } from '../crop-bodies'

const ORIGINAL = {
  photoId: '22222222-2222-4222-8222-222222222222',
  albums: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Coast' }],
  isFavourite: true,
  mark: 'culled',
}
const FRAME = { centreX: 5, centreY: 6, width: 3, height: 2, tilt: -45 }

describe('CropBodies', () => {
  describe('checkRequest', () => {
    it('returns a request that is right', () => {
      const request = CropBodies.checkRequest({ frame: FRAME, mark: 'culled' })

      expect(request).toEqual({ frame: FRAME, mark: 'culled' })
    })

    it.each([
      [{ frame: { ...FRAME, width: 0 }, mark: 'none' }],
      [{ frame: { ...FRAME, height: 0 }, mark: 'none' }],
      [{ frame: { ...FRAME, centreX: '5' }, mark: 'none' }],
      [{ frame: { ...FRAME, tilt: 45.1 }, mark: 'none' }],
      [{ frame: FRAME, mark: 'favourite' }],
    ])('refuses %j', (body) => {
      expect(() => CropBodies.checkRequest(body)).toThrow(BadRequest)
    })
  })

  describe('checkUndo', () => {
    it('returns the edits, without a field that they do not have', () => {
      const area = { x: 1, y: 2, width: 3, height: 4 }
      const edits = [
        { id: 'edit-1', action: 'crop', parameters: { ...area, z: 5 } },
        { action: 'rotate', parameters: { angle: 90, axis: 'vertical' } },
        { action: 'mirror', parameters: { axis: 'vertical', angle: 1 } },
      ]

      expect(CropBodies.checkUndo({ kind: 'edit', edits })).toEqual({
        kind: 'edit',
        edits: [
          { action: 'crop', parameters: area },
          { action: 'rotate', parameters: { angle: 90 } },
          { action: 'mirror', parameters: { axis: 'vertical' } },
        ],
      })
    })

    it('returns the original that a new photo replaced', () => {
      const undo = { kind: 'replacement', original: ORIGINAL }

      expect(CropBodies.checkUndo(undo)).toEqual(undo)
    })

    it.each([
      [{ photoId: 'x' }],
      [{ albums: [{ id: 'x', name: 'Coast' }] }],
      [{ albums: null }],
      [{ isFavourite: 'yes' }],
      [{ mark: 'favourite' }],
    ])('refuses an original with %j', (fields) => {
      const original = { ...ORIGINAL, ...fields }

      expect(() => CropBodies.checkUndo({ kind: 'replacement', original })).toThrow(BadRequest)
    })

    it.each([
      [{ kind: 'other', edits: [] }],
      [{ kind: 'edit' }],
      [{ kind: 'edit', edits: [null] }],
      [{ kind: 'edit', edits: [{ action: 'blur', parameters: {} }] }],
      [{ kind: 'edit', edits: [{ action: 'mirror', parameters: { axis: 'both' } }] }],
      [{ kind: 'edit', edits: [{ action: 'crop', parameters: { x: 1 } }] }],
    ])('refuses %j', (body) => {
      expect(() => CropBodies.checkUndo(body)).toThrow(BadRequest)
    })
  })
})
