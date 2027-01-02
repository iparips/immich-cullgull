// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { PostRepository } from '../../groups'
import { PostingRefusal } from '../../models/posting-refusal'
import type { SqlDatabase } from '../../store'
import { aDatabaseWithGroup } from '../../testUtils/a-drafting-side'
import { buildGroupStores } from '../../testUtils/group-stores'
import { SuggestionRepository } from '../suggestion-repository'
import { TextRepository } from '../text-repository'

describe('TextRepository', () => {
  let database: SqlDatabase
  let posts: PostRepository
  let suggestions: SuggestionRepository
  let texts: TextRepository
  const findState = (key: string | null) =>
    suggestions.find(1)?.texts.find((text) => text.key === key)
  const readCaption = () => posts.findPost(1)?.caption
  const readAltText = () => posts.findPost(1)?.photos[0].altText
  /** One whole run that wrote the caption and the alt text of photo a. */
  const writeBoth = (words = 'new') => {
    const run = suggestions.begin(1, [null, 'a'])
    texts.saveSuggested(1, null, `Caption, ${words}`)
    texts.saveSuggested(1, 'a', `Alt text, ${words}`)
    suggestions.finish(run)
  }

  beforeEach(() => {
    database = aDatabaseWithGroup('a', 'b')
    ;({ posts } = buildGroupStores(database))
    suggestions = new SuggestionRepository(database)
    texts = new TextRepository(database, posts)
  })

  describe('saveTyped', () => {
    it('leaves a text awaited, and its origin, when it is the stored one', () => {
      suggestions.begin(1, [null])

      texts.saveTyped(1, null, '')

      expect(findState(null)).toMatchObject({ origin: 'untouched', isAwaited: true })
    })

    it.each(['Boats', ''])('saves %j as typed, and no longer awaited', (text) => {
      writeBoth()
      suggestions.begin(1, ['a'])

      texts.saveTyped(1, 'a', text)

      expect(readAltText()).toBe(text)
      expect(findState('a')).toMatchObject({ origin: 'typed', isAwaited: false })
    })

    it('leaves a failed post idle when it was the last text awaited', () => {
      suggestions.fail(suggestions.begin(1, [null]), 'No answer.')

      texts.saveTyped(1, null, 'Boats')

      expect(suggestions.find(1)).toMatchObject({ state: 'idle', failure: null })
    })

    it('leaves a failed post failed when another text is awaited', () => {
      suggestions.fail(suggestions.begin(1, [null, 'a']), 'No answer.')

      texts.saveTyped(1, null, 'Boats')

      expect(suggestions.find(1)?.state).toBe('failed')
    })

    it('leaves a post writing when it was the last text awaited', () => {
      suggestions.begin(1, [null])

      texts.saveTyped(1, null, 'Boats')

      expect(suggestions.find(1)?.state).toBe('writing')
    })

    it('throws and keeps no origin when the photo is not in the post', () => {
      suggestions.markSeen(1, [])

      expect(() => texts.saveTyped(1, 'z', 'A boat')).toThrow(PostingRefusal.notHere())

      expect(suggestions.find(1)?.texts).toEqual([])
    })
  })

  describe('saveConfirmed', () => {
    it.each([
      [' ', 'untouched'],
      ['Boats', 'typed'],
    ])('over a suggestion, counts %j as %s', (text, origin) => {
      writeBoth()

      texts.saveConfirmed(1, null, text)

      expect(readCaption()).toBe(text)
      expect(findState(null)?.origin).toBe(origin)
    })

    it('counts blank text over typed text as typed', () => {
      suggestions.markSeen(1, [null])
      texts.saveTyped(1, null, 'Boats')

      texts.saveConfirmed(1, null, '')

      expect(findState(null)?.origin).toBe('typed')
    })
  })

  describe('saveSuggested', () => {
    it('saves the text as suggested, with a way back, and asks for a review', () => {
      suggestions.begin(1, [null])

      texts.saveSuggested(1, null, 'Trams go by.')

      expect(readCaption()).toBe('Trams go by.')
      expect(findState(null)).toEqual({
        key: null,
        origin: 'suggested',
        isAwaited: false,
        canUndo: true,
        lastSuggestion: 'Trams go by.',
      })
      expect(suggestions.find(1)).toMatchObject({ hasWritten: true, isToReview: true })
    })
  })

  describe('undo', () => {
    it('brings both texts back with their origins, and ends the review it began', () => {
      suggestions.markSeen(1, [null, 'a'])
      texts.saveTyped(1, null, 'Typed')
      writeBoth()

      texts.undo(1)

      expect([readCaption(), readAltText()]).toEqual(['Typed', ''])
      expect([findState(null)?.origin, findState('a')?.origin]).toEqual(['typed', 'untouched'])
      expect(findState(null)).toMatchObject({ canUndo: false, lastSuggestion: 'Caption, new' })
      expect(suggestions.find(1)?.isToReview).toBe(false)
    })

    it('leaves a post to review when it was before the run', () => {
      writeBoth('old')
      writeBoth('new')

      texts.undo(1)

      expect(readCaption()).toBe('Caption, old')
      expect(suggestions.find(1)?.isToReview).toBe(true)
    })

    it('keeps a text typed since, brings the other back, and leaves the post to review', () => {
      writeBoth()
      texts.saveTyped(1, null, 'Typed since')

      texts.undo(1)

      expect([readCaption(), readAltText()]).toEqual(['Typed since', ''])
      expect(suggestions.find(1)?.isToReview).toBe(true)
    })

    it('changes nothing while the post is being written', () => {
      suggestions.begin(1, [null, 'a'])
      texts.saveSuggested(1, 'a', 'A tram')

      texts.undo(1)

      expect(readAltText()).toBe('A tram')
    })
  })

  describe('endReview', () => {
    it('marks suggested text as reviewed, with no way back', () => {
      writeBoth()

      texts.endReview(1)

      expect(findState(null)).toMatchObject({ origin: 'reviewed', canUndo: false })
      expect(suggestions.find(1)?.isToReview).toBe(false)
    })

    it('ends the run under way, and awaits nothing', () => {
      const run = suggestions.begin(1, [null])

      texts.endReview(1)

      expect(suggestions.find(1)?.state).toBe('idle')
      expect(suggestions.find(1)?.runId).not.toBe(run.runId)
      expect(findState(null)?.isAwaited).toBe(false)
    })

    it('leaves a new post new', () => {
      texts.endReview(1)

      expect(suggestions.find(1)).toBeNull()
    })
  })
})
