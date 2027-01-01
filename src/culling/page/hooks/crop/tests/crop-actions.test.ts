import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import type { CullSession } from '../../../session/cull-session'
import { Shortcut } from '../../../../../shared/keyboard'
import { type ChangeDraftFn, CropActions } from '../crop-actions'
import { CropDraft } from '../crop-draft'

describe('CropActions', () => {
  const opened = CropDraft.open(aCropStart())
  const changed = opened.zoomBy(2)
  const change = vi.fn<(changeDraftFn: ChangeDraftFn) => void>()
  const onClose = vi.fn()
  const undo = vi.fn()
  const build = (session: CullSession) => new CropActions(session, 'a', { change, undo }, onClose)
  const press = (session: CullSession, key: string) =>
    Shortcut.findAction(build(session).buildShortcuts(changed), key)?.()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('findBlocker', () => {
    it.each([
      ["the session's reason first", { hasUnsavedMarks: true }, opened, 'Saving marks'],
      ['a reason while the photo is being opened', {}, null, 'Opening the photo'],
      ['one while nothing has changed', {}, opened, 'Nothing has changed'],
      ['none once it has', {}, changed, null],
    ])('gives %s', (_, fields, draft, reason) => {
      expect(build(aCullSession(fields)).findBlocker(draft)).toBe(reason)
    })
  })

  describe('save', () => {
    it('saves the frame shown', () => {
      const session = aCullSession()

      build(session).save(changed)

      expect(vi.mocked(session.saveCrop).mock.calls).toEqual([['a', changed.frame]])
    })

    it.each([null, opened])('saves nothing while blocked, as for %s', (draft) => {
      const session = aCullSession()

      build(session).save(draft)

      expect(session.saveCrop).not.toHaveBeenCalled()
    })
  })

  describe('buildShortcuts', () => {
    it.each([
      ['+', 2.4],
      ['=', 2.4],
      ['-', 2 / 1.2],
      ['r', 1],
    ])('changes the draft with %s', (key, zoom) => {
      press(aCullSession(), key)

      const [[changeDraftFn]] = change.mock.calls
      expect(changeDraftFn(changed).frame.width).toBeCloseTo(4000 / zoom)
    })

    it.each([
      ['ArrowLeft', -0.1],
      ['ArrowRight', 0.1],
      ['Shift+ArrowLeft', -1],
      ['Shift+ArrowRight', 1],
    ])('tilts with %s', (key, tilt) => {
      press(aCullSession(), key)

      const [[changeDraftFn]] = change.mock.calls
      expect(changeDraftFn(changed).frame.tilt).toBe(tilt)
    })

    it('undoes with Z', () => {
      press(aCullSession(), 'z')

      expect(undo).toHaveBeenCalledOnce()
    })

    it('saves with Enter, and cancels with Escape', () => {
      const session = aCullSession()

      press(session, 'Enter')
      press(session, 'Escape')

      expect(session.saveCrop).toHaveBeenCalledOnce()
      expect(onClose).toHaveBeenCalledOnce()
    })

    it.each(['+', '=', '-', 'r', 'z', 'ArrowLeft', 'Shift+ArrowRight', 'Enter', 'Escape'])(
      'does nothing with %s while a crop is saved',
      (key) => {
        const session = aCullSession({ isMoving: true })

        press(session, key)

        expect(change).not.toHaveBeenCalled()
        expect(undo).not.toHaveBeenCalled()
        expect(session.saveCrop).not.toHaveBeenCalled()
        expect(onClose).not.toHaveBeenCalled()
      },
    )
  })
})
