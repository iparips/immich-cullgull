// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { SqlDatabase } from '../../store'
import {
  aDatabaseWithGroup,
  aDraftingSide,
  type DraftingSide,
  saveGroup,
} from '../../testUtils/a-drafting-side'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'

/** Questions 1 and 2 are on photos a and b, and 3 is on the caption, unless a race changes it. */
describe('a change while Mistral writes', () => {
  let database: SqlDatabase
  let side: DraftingSide
  const readSuggestion = () => side.suggestions.find(1)

  /** Makes the change once that question has arrived, lets the answer go, and waits for the end. */
  const changeDuring = async (number: number, changeFn: () => void) => {
    const held = side.mistral.hold(number)
    const writing = side.drafter.draftMade(1)
    await held.arrived
    changeFn()
    held.releaseFn()
    await writing
  }

  beforeEach(async () => {
    database = aDatabaseWithGroup('a', 'b')
    side = await aDraftingSide(database)
  })

  it('keeps an alt text typed during its question, and writes the other texts', async () => {
    await changeDuring(1, () => side.texts.saveTyped(1, 'a', 'Typed'))

    expect(side.readTexts()).toEqual(['Caption 3\n\n#tram', 'Typed', 'Alt text 2'])
  })

  it('keeps a caption typed while the alt texts are written, and never asks for one', async () => {
    await changeDuring(1, () => side.texts.saveTyped(1, null, 'Typed'))

    expect(side.readTexts()).toEqual(['Typed', 'Alt text 1', 'Alt text 2'])
    expect(side.mistral.questions).toHaveLength(2)
  })

  it('ends with no failure when the last text was typed, and its question then failed', async () => {
    side.mistral.statuses.set(3, 400)

    await changeDuring(3, () => side.texts.saveTyped(1, null, 'Typed'))

    expect(side.readTexts()[0]).toBe('Typed')
    expect(readSuggestion()).toMatchObject({ state: 'idle', failure: null })
  })

  it('goes on when the question failed on a photo taken out meanwhile', async () => {
    side.mistral.statuses.set(1, 400)

    await changeDuring(1, () => saveGroup(database, ['b']))

    expect(side.readTexts()).toEqual(['Caption 3\n\n#tram', 'Alt text 2'])
    expect(readSuggestion()?.state).toBe('idle')
  })

  it('saves the suggested caption when a late save repeats the stored one', async () => {
    await changeDuring(3, () => side.texts.saveTyped(1, null, ''))

    expect(side.readTexts()[0]).toBe('Caption 3\n\n#tram')
  })

  it('drops the text of a photo taken out meanwhile', async () => {
    await changeDuring(1, () => saveGroup(database, ['b']))
    saveGroup(database, ['a', 'b'])

    expect(side.readTexts()).toEqual(['Caption 3\n\n#tram', '', 'Alt text 2'])
  })

  it('drops the text of a photo that a new order moved past the limit', async () => {
    saveGroup(database, ['a', 'b', 'c', 'd', 'e'])

    await changeDuring(1, () => side.posts.saveOrder(1, ['b', 'c', 'd', 'e', 'a']))

    expect(side.posts.findPost(1)?.photos[4].altText).toBe('')
  })

  it('ends, and asks no more, when the last photo is taken out', async () => {
    await changeDuring(1, () => saveGroup(database, []))

    expect(readSuggestion()?.state).toBe('idle')
    expect(side.mistral.questions).toHaveLength(1)
    expect(side.logger.info).not.toHaveBeenCalled()
  })

  it('has the same run write for a photo added meanwhile', async () => {
    await changeDuring(1, () => {
      saveGroup(database, ['a', 'b', 'c'])
      void side.drafter.draftAdded(1, ['c'])
    })

    expect(readSuggestion()?.runId).toBe(1)
    expect(side.readTexts()).toEqual([
      'Caption 4\n\n#tram',
      'Alt text 1',
      'Alt text 2',
      'Alt text 3',
    ])
  })

  it('drops the text, and asks no more, when the review ends meanwhile', async () => {
    await changeDuring(1, () => side.texts.endReview(1))

    expect(side.readTexts()).toEqual(['', '', ''])
    expect(side.mistral.questions).toHaveLength(1)
  })

  it('has a second run write every text when the review ended before it', async () => {
    const [first, second] = [side.mistral.hold(1), side.mistral.hold(2)]
    const firstRun = side.drafter.draftMade(1)
    await first.arrived
    side.texts.endReview(1)
    const secondRun = side.drafter.draftAnother(1)
    await second.arrived

    first.releaseFn()
    await firstRun
    expect(side.readTexts()).toEqual(['', '', ''])
    second.releaseFn()
    await secondRun

    expect(side.readTexts()).toEqual(['Caption 4\n\n#tram', 'Alt text 2', 'Alt text 3'])
  })

  it('drops the text when the post is locked meanwhile', async () => {
    await changeDuring(1, () => side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt()))

    expect(side.readTexts()).toEqual(['', '', ''])
    expect(readSuggestion()?.state).toBe('idle')
  })

  it('fails the group at a restart, and "Try again" writes the rest', async () => {
    const held = side.mistral.hold(2)
    void side.drafter.draftMade(1)
    await held.arrived
    side = await aDraftingSide(database)

    side.drafter.recover()
    expect(readSuggestion()?.state).toBe('failed')
    await side.drafter.draftAgain(1)

    expect(side.readTexts()).toEqual(['Caption 2\n\n#tram', 'Alt text 1', 'Alt text 1'])
  })
})
