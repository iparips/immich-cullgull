import { describe, expect, it } from 'vitest'
import { aCropStart } from '../../../../../testUtils/a-crop-start'
import { CropDraft } from '../../crop-draft'
import { DraftHistory } from '../draft-history'

describe('DraftHistory', () => {
  const opened = DraftHistory.open(CropDraft.open(aCropStart()))
  const getTilts = (history: DraftHistory) =>
    [history, history.undo(), history.undo().undo()].map(({ draft }) => draft.frame.tilt)

  it('undoes one gesture at a time, and stops at the draft opened', () => {
    const history = opened
      .change((draft) => draft.setTilt(1), 1)
      .change((draft) => draft.setTilt(2), 2)

    expect(getTilts(history)).toEqual([2, 1, 0])
    expect(history.undo().undo().undo().draft).toBe(opened.draft)
  })

  it('undoes all changes of one gesture at once', () => {
    const history = opened
      .change((draft) => draft.setTilt(1), 1)
      .change((draft) => draft.setTilt(2), 2)
      .change((draft) => draft.setTilt(3), 2)

    expect(getTilts(history)).toEqual([3, 1, 0])
  })

  it('skips a gesture that left the frame as it was', () => {
    const history = opened
      .change((draft) => draft.setTilt(45), 1)
      .change((draft) => draft.tiltBy(1), 2)

    expect(getTilts(history)).toEqual([45, 0, 0])
  })

  it('adds no step when the very same draft comes back', () => {
    expect(opened.change((draft) => draft, 1)).toBe(opened)
  })
})
