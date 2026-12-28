import { describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { MoveAction } from '../move-action'
import { MoveActionFactory } from '../move-action-factory'

const ids = ['a', 'b', 'c']

describe('MoveActionFactory', () => {
  const marks = { pickedIds: ['a'], culledIds: ['b'], toArchiveIds: ['c'] }
  const factory = new MoveActionFactory(aCullSession({ state: aCullState(marks) }))
  const unmarked = new MoveActionFactory(aCullSession())

  it.each([
    [factory.buildTrashUnpicked(ids, vi.fn()), 'Delete the 1 unpicked', 1, true],
    [factory.buildTrashCulled(ids), 'Delete the 1 culled (Shift+X)', 1, true],
    [factory.buildArchivePhoto('a', vi.fn()), 'Archive (Shift+A)', 1, false],
    [factory.buildArchivePhoto(null, vi.fn()), 'Archive (Shift+A)', 0, false],
    [factory.buildArchiveSelected(['a', 'b']), 'Archive the 2 selected (Shift+A)', 2, false],
    [factory.buildCopyAndDelete(['a', 'b'], true, vi.fn()), 'Copy and delete 2', 2, true],
    [factory.buildCopyAndDelete(['a', 'b'], false, vi.fn()), 'Delete 2', 2, true],
    [factory.buildCopyAndDelete([], true, vi.fn()), 'Copy and delete', 0, true],
    [unmarked.buildTrashCulled(ids), 'Delete the culled (Shift+X)', 0, true],
  ])('counts and labels %j as "%s"', ({ button }, label, count, isDelete) => {
    expect(button).toEqual({ label, count, isDelete })
  })

  it('ends the label of the unpicked as asked', () => {
    const { button } = factory.buildTrashUnpicked(ids, vi.fn(), { labelEnd: ' of 2024' })

    expect(button.label).toBe('Delete the 1 unpicked of 2024')
  })

  it('counts the culled among the unpicked', () => {
    const state = aCullState({ pickedIds: ['a'], culledIds: ['b'] })
    const actions = new MoveActionFactory(aCullSession({ state }))

    expect(actions.buildTrashUnpicked(ids, vi.fn()).button.count).toBe(2)
  })

  it.each([
    ['blocks', { needsPick: true }, 'Pick a photo to keep first'],
    ['allows', {}, null],
  ])('%s deleting the unpicked with no pick when given %j', (_, options, expected) => {
    expect(unmarked.buildTrashUnpicked(ids, vi.fn(), options).blocker).toBe(expected)
  })
})

describe('MoveAction', () => {
  const anAction = (blocker: string | null, count = 1, moveFn = vi.fn(), isDelete = true) =>
    new MoveAction({ label: 'Move', count, isDelete }, blocker, moveFn)

  describe('run', () => {
    it.each([
      ['acts once when nothing blocks it', null, 1],
      ['does nothing while blocked', 'Saving marks', 0],
    ])('%s', (_, blocker, callCount) => {
      const moveFn = vi.fn()

      anAction(blocker, 1, moveFn).run()

      expect(moveFn).toHaveBeenCalledTimes(callCount)
    })
  })

  describe('findBlockerToShow', () => {
    it('passes over a button with no photos', () => {
      const actions = [anAction('Nothing to delete or archive', 0), anAction('Saving marks')]

      expect(MoveAction.findBlockerToShow(actions)).toBe('Saving marks')
    })

    it('passes over an archive', () => {
      expect(MoveAction.findBlockerToShow([anAction('Saving marks', 1, vi.fn(), false)])).toBeNull()
    })

    it('is null when nothing with photos is blocked', () => {
      const actions = [anAction('Nothing to delete or archive', 0), anAction(null)]

      expect(MoveAction.findBlockerToShow(actions)).toBeNull()
    })
  })
})
