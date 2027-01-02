// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import type { SqlDatabase } from '../../store'
import {
  aDatabaseWithGroup,
  aDraftingSide,
  type DraftingSide,
  saveGroup,
} from '../../testUtils/a-drafting-side'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'

describe('GroupDrafter', () => {
  let database: SqlDatabase
  let side: DraftingSide
  const countQuestions = () => side.mistral.questions.length
  /** Of photos a and b, written in three questions. */
  const writeGroup = () => side.drafter.draftMade(1)
  const failGroupAt = async (number: number) => {
    side.mistral.statuses.set(number, 400)
    await writeGroup()
  }

  beforeEach(async () => {
    database = aDatabaseWithGroup('a', 'b')
    side = await aDraftingSide(database)
  })

  describe('draftMade', () => {
    it('writes the alt texts, then the caption, of a new group', async () => {
      await side.drafter.draftMade(1)

      expect(side.readTexts()).toEqual(['Caption 3\n\n#tram', 'Alt text 1', 'Alt text 2'])
    })

    it('writes the alt texts alone when the tag came back with a typed caption', async () => {
      side.texts.saveTyped(1, null, 'Typed')

      await side.drafter.draftMade(1)

      expect(side.readTexts()).toEqual(['Typed', 'Alt text 1', 'Alt text 2'])
    })

    it('asks nothing, and leaves the group new, when the tick is off', async () => {
      side.suggestionSettings.saveIsOn(false)

      await side.drafter.draftMade(1)

      expect(countQuestions()).toBe(0)
      expect(side.suggestions.find(1)).toBeNull()
    })

    it('does nothing when the group has no photo yet', async () => {
      saveGroup(database, [])

      await side.drafter.draftMade(1)

      expect(side.suggestions.find(1)).toBeNull()
    })
  })

  describe('draftOpened', () => {
    it('writes every text of a new group', async () => {
      await side.drafter.draftOpened(1)

      expect(side.readTexts()).toEqual(['Caption 3\n\n#tram', 'Alt text 1', 'Alt text 2'])
    })

    it('keeps a caption typed before the group was opened', async () => {
      side.texts.saveTyped(1, null, 'Typed')

      await side.drafter.draftOpened(1)

      expect(side.readTexts()).toEqual(['Typed', 'Alt text 1', 'Alt text 2'])
    })

    it('asks nothing for a group first opened with the tick off, even once it is on', async () => {
      side.suggestionSettings.saveIsOn(false)
      await side.drafter.draftOpened(1)
      side.suggestionSettings.saveIsOn(true)

      await side.drafter.draftOpened(1)

      expect(countQuestions()).toBe(0)
    })

    it('asks nothing for a group with typed text from before the feature', async () => {
      database.exec(
        "INSERT INTO suggested_text (post_id, asset_id, origin) VALUES (1, '', 'typed')",
      )
      database.exec('INSERT INTO suggestion (post_id) VALUES (1)')

      await side.drafter.draftOpened(1)

      expect(countQuestions()).toBe(0)
    })

    it('writes the alt text alone of a photo not seen, in a group written before', async () => {
      await writeGroup()
      saveGroup(database, ['a', 'b', 'c'])

      await side.drafter.draftOpened(1)

      expect(countQuestions()).toBe(4)
      expect(side.readTexts()[3]).toBe('Alt text 4')
    })

    it('asks nothing when a group written before has nothing new', async () => {
      await writeGroup()

      await side.drafter.draftOpened(1)

      expect(countQuestions()).toBe(3)
    })

    it('leaves a photo not seen in a failed group to "Try again"', async () => {
      await failGroupAt(2)
      saveGroup(database, ['a', 'b', 'c'])

      await side.drafter.draftOpened(1)
      expect(countQuestions()).toBe(2)
      await side.drafter.draftAgain(1)

      expect(side.readTexts()).toEqual([
        'Caption 5\n\n#tram',
        'Alt text 1',
        'Alt text 3',
        'Alt text 4',
      ])
    })

    it('asks nothing when the group is locked', async () => {
      side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt())

      await side.drafter.draftOpened(1)

      expect(side.suggestions.find(1)).toBeNull()
    })
  })

  describe('draftAdded', () => {
    it('writes the alt text alone of a photo added to a group written before', async () => {
      await writeGroup()
      saveGroup(database, ['a', 'b', 'c'])

      await side.drafter.draftAdded(1, ['c'])

      expect(countQuestions()).toBe(4)
      expect(side.readTexts()[3]).toBe('Alt text 4')
    })

    it('writes for a photo taken out before its text was written, and added again', async () => {
      const held = side.mistral.hold(1)
      const writing = writeGroup()
      await held.arrived
      saveGroup(database, ['a'])
      held.releaseFn()
      await writing
      saveGroup(database, ['a', 'b'])

      await side.drafter.draftAdded(1, ['b'])

      expect(side.readTexts()[2]).toBe('Alt text 3')
    })

    it('leaves the other texts empty when their suggestions were undone', async () => {
      await writeGroup()
      side.texts.undo(1)
      saveGroup(database, ['a', 'b', 'c'])

      await side.drafter.draftAdded(1, ['c'])

      expect(side.readTexts()).toEqual(['', '', '', 'Alt text 4'])
    })

    it('asks nothing when the group was never drafted', async () => {
      await side.drafter.draftAdded(1, ['b'])

      expect(countQuestions()).toBe(0)
    })
  })

  describe('draftAnother', () => {
    it('writes the caption, typed or not, and each alt text that is not typed', async () => {
      side.texts.saveTyped(1, null, 'Typed')
      side.texts.saveTyped(1, 'a', 'Typed too')

      await side.drafter.draftAnother(1)

      expect(side.readTexts()).toEqual(['Caption 2\n\n#tram', 'Typed too', 'Alt text 1'])
    })

    it('sends a suggestion that was undone, to be said in other words', async () => {
      await writeGroup()
      side.texts.undo(1)

      await side.drafter.draftAnother(1)

      const lastTexts = side.mistral.questions.slice(3).map(({ facts }) => facts.lastText)
      expect(lastTexts).toEqual(['Alt text 1', 'Alt text 2', 'Caption 3\n\n#tram'])
    })

    it('starts nothing when the group is being written', async () => {
      const held = side.mistral.hold(1)
      const writing = writeGroup()
      await held.arrived

      await side.drafter.draftAnother(1)
      held.releaseFn()
      await writing

      expect(countQuestions()).toBe(3)
    })

    it('throws at once when the group has no photo', () => {
      saveGroup(database, [])

      expect(() => side.drafter.draftAnother(1)).toThrow(PostingRefusal.notHere())
    })
  })

  describe('draftAgain', () => {
    it('writes what was not written, and no more', async () => {
      await failGroupAt(2)

      await side.drafter.draftAgain(1)

      expect(countQuestions()).toBe(4)
      expect(side.readTexts()).toEqual(['Caption 4\n\n#tram', 'Alt text 1', 'Alt text 3'])
    })

    it('asks nothing when the missing text was typed since', async () => {
      await failGroupAt(3)
      side.texts.saveTyped(1, null, 'Typed')

      await side.drafter.draftAgain(1)

      expect(countQuestions()).toBe(3)
      expect(side.readTexts()[0]).toBe('Typed')
    })
  })

  it.each(['draftAnother', 'draftAgain'] as const)(
    'throws from %s, naming the key, when there is none',
    async (method) => {
      const { drafter } = await aDraftingSide(database, false)

      expect(() => drafter[method](1)).toThrow(PostingRefusal.noMistral())
    },
  )

  describe('recover', () => {
    it('fails a group cut off while being written, and sends nothing', () => {
      side.suggestions.begin(1, [null, 'a', 'b'])

      side.drafter.recover()

      expect(side.suggestions.find(1)).toMatchObject({
        state: 'failed',
        failure: 'Cullgull stopped while Mistral was writing. Try again, or type it.',
      })
      expect(side.logger.warn.mock.calls).toEqual([['Text cut off by the last stop: 1 posts']])
      expect(countQuestions()).toBe(0)
    })

    it('logs nothing when none was cut off', () => {
      side.drafter.recover()

      expect(side.logger.warn).not.toHaveBeenCalled()
    })
  })
})
