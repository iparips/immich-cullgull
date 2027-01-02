// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { SqlDatabase } from '../../store'
import { aDatabaseWithGroup } from '../../testUtils/a-drafting-side'
import { buildGroupStores } from '../../testUtils/group-stores'
import { SuggestionRun } from '../models/suggestion-run'
import { SuggestionRepository } from '../suggestion-repository'
import { TextRepository } from '../text-repository'

describe('SuggestionRepository', () => {
  let database: SqlDatabase
  let suggestions: SuggestionRepository
  let texts: TextRepository
  const listAwaited = () =>
    suggestions
      .find(1)
      ?.texts.filter(({ isAwaited }) => isAwaited)
      .map(({ key }) => key)
  const canUndo = () => suggestions.find(1)?.texts.some((text) => text.canUndo)

  beforeEach(() => {
    database = aDatabaseWithGroup('a', 'b')
    suggestions = new SuggestionRepository(database)
    texts = new TextRepository(database, buildGroupStores(database).posts)
  })

  it('finds and lists nothing of a new post', () => {
    expect(suggestions.find(1)).toBeNull()
    expect(suggestions.listSuggestions()).toEqual([])
  })

  describe('markSeen', () => {
    it('adds a text without a row as untouched, and leaves one with a row', () => {
      texts.saveTyped(1, null, 'Typed')

      suggestions.markSeen(1, [null, 'a'])

      const found = suggestions.find(1)
      expect(found?.state).toBe('idle')
      expect(found?.texts.map(({ key, origin }) => [key, origin])).toEqual([
        [null, 'typed'],
        ['a', 'untouched'],
      ])
    })
  })

  describe('addAwaited', () => {
    it('adds to what the run under way writes', () => {
      suggestions.begin(1, ['a'])

      suggestions.addAwaited(1, ['b'])

      expect(listAwaited()).toEqual(['a', 'b'])
      expect(suggestions.find(1)).toMatchObject({ runId: 1, state: 'writing' })
    })
  })

  describe('begin', () => {
    it('starts the first run of a new post, for those texts alone', () => {
      expect(suggestions.begin(1, [null, 'a'])).toEqual(new SuggestionRun(1, 1))

      expect(suggestions.find(1)?.state).toBe('writing')
      expect(listAwaited()).toEqual([null, 'a'])
    })

    it('counts the run up, and forgets what undo would bring back', () => {
      suggestions.begin(1, ['a'])
      texts.saveSuggested(1, 'a', 'A tram')
      expect(canUndo()).toBe(true)

      expect(suggestions.begin(1, ['b']).runId).toBe(2)

      expect(canUndo()).toBe(false)
    })

    it('clears the failure', () => {
      suggestions.fail(suggestions.begin(1, ['a']), 'No answer.')

      suggestions.begin(1, ['b'])

      expect(suggestions.find(1)?.failure).toBeNull()
      expect(listAwaited()).toEqual(['b'])
    })
  })

  describe('beginAgain', () => {
    it('keeps what is awaited and what undo would bring back, and counts the run up', () => {
      const run = suggestions.begin(1, ['a', 'b'])
      texts.saveSuggested(1, 'a', 'A tram')
      suggestions.fail(run, 'No answer.')

      expect(suggestions.beginAgain(1)).toEqual(new SuggestionRun(1, 2))

      expect(listAwaited()).toEqual(['b'])
      expect(canUndo()).toBe(true)
      expect(suggestions.find(1)).toMatchObject({ state: 'writing', failure: null })
    })
  })

  describe('finish', () => {
    it('ends the last run, and forgets a text never written', () => {
      suggestions.finish(suggestions.begin(1, ['a']))

      expect(suggestions.find(1)).toMatchObject({ state: 'idle', texts: [] })
    })

    it('keeps what Mistral wrote before for a text it stops waiting for', () => {
      suggestions.finish(suggestions.begin(1, ['a']))
      suggestions.begin(1, ['a'])
      texts.saveSuggested(1, 'a', 'A tram')
      suggestions.finish(new SuggestionRun(1, 2))
      texts.undo(1)

      suggestions.finish(suggestions.begin(1, ['a']))

      expect(suggestions.find(1)?.texts.map(({ lastSuggestion }) => lastSuggestion)).toEqual([
        'A tram',
      ])
    })

    it('changes nothing for an earlier run', () => {
      const earlier = suggestions.begin(1, ['a'])
      suggestions.begin(1, ['a'])

      suggestions.finish(earlier)

      expect(suggestions.find(1)?.state).toBe('writing')
      expect(listAwaited()).toEqual(['a'])
    })
  })

  describe('fail', () => {
    it('keeps the failure and what is awaited', () => {
      suggestions.fail(suggestions.begin(1, ['a']), 'No answer.')

      expect(suggestions.find(1)).toMatchObject({ state: 'failed', failure: 'No answer.' })
      expect(listAwaited()).toEqual(['a'])
    })

    it('changes nothing for an earlier run', () => {
      const earlier = suggestions.begin(1, ['a'])
      suggestions.begin(1, ['a'])

      suggestions.fail(earlier, 'No answer.')

      expect(suggestions.find(1)?.state).toBe('writing')
    })
  })

  describe('failInterrupted', () => {
    it('fails each post left writing, and no other, and gives how many', () => {
      const otherId = buildGroupStores(database).posts.savePost('cullgull/2026-12/boats', null)
      suggestions.begin(1, ['a'])
      suggestions.markSeen(otherId, [null])

      expect(suggestions.failInterrupted('Stopped.')).toBe(1)

      expect(suggestions.listSuggestions().map(({ state }) => state)).toEqual(['failed', 'idle'])
    })
  })
})
