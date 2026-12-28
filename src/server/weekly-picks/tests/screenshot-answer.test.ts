// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ScreenshotAnswer } from '../screenshot-answer'

const anAnswer = (fields: object = {}) => ({
  kind: 'pick',
  name: 'Example Book',
  points: ['a made-up novel'],
  text: '',
  source: 'The Example Times',
  address: 'https://example.org/book',
  ...fields,
})

describe('ScreenshotAnswer', () => {
  describe('check', () => {
    it("gives a pick holding the screenshot's ID, with white space trimmed and joined", () => {
      const answer = anAnswer({ name: ' Example\n Book ', points: ['a  made-up\tnovel ', ' '] })

      expect(ScreenshotAnswer.check(answer, 'photo-1')).toEqual({
        pick: {
          name: 'Example Book',
          points: ['a made-up novel'],
          source: 'The Example Times',
          address: 'https://example.org/book',
          photoIds: ['photo-1'],
        },
      })
    })

    it('gives null for an empty source, and for an address that is not whole', () => {
      const answer = anAnswer({ source: ' ', address: 'example.org/bo...' })

      expect(ScreenshotAnswer.check(answer, 'photo-1')).toEqual({
        pick: {
          name: 'Example Book',
          points: ['a made-up novel'],
          source: null,
          address: null,
          photoIds: ['photo-1'],
        },
      })
    })

    it.each([
      ['its author', 'A. Speaker', 'A. Speaker'],
      ['a null author when it has no name', '', null],
    ])("gives a quote holding its words, the screenshot's ID and %s", (_, name, author) => {
      const answer = anAnswer({ kind: 'quote', name, text: 'A made-up sentence.' })

      expect(ScreenshotAnswer.check(answer, 'photo-1')).toEqual({
        quote: {
          text: 'A made-up sentence.',
          author,
          source: 'The Example Times',
          address: 'https://example.org/book',
          photoIds: ['photo-1'],
        },
      })
    })

    it.each([
      ['the kind is nothing', { kind: 'nothing' }],
      ['a pick has no name', { name: ' ' }],
    ])('gives nothing-found when %s', (_, fields) => {
      expect(ScreenshotAnswer.check(anAnswer(fields), 'photo-1')).toBe('nothing-found')
    })

    it.each([
      ['a field is missing', anAnswer({ source: undefined })],
      ['the points are missing', anAnswer({ points: undefined })],
      ['a point is not a string', anAnswer({ points: [1] })],
      ['a field is not a string', anAnswer({ address: null })],
      ['the answer is null', null],
      ['the kind is another word', anAnswer({ kind: 'song' })],
      ['a pick has no points', anAnswer({ points: [' '] })],
      ['a quote has no text', anAnswer({ kind: 'quote', text: '' })],
    ])('gives unusable when %s', (_, answer) => {
      expect(ScreenshotAnswer.check(answer, 'photo-1')).toBe('unusable')
    })
  })
})
