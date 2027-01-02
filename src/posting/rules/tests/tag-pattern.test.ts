import { describe, expect, it } from 'vitest'
import { TagPattern } from '../tag-pattern'

describe('TagPattern', () => {
  const pattern = new TagPattern()

  describe('isUnderStart', () => {
    it.each([
      ['cullgull', true],
      ['cullgull/a', true],
      ['cullgulls', false],
      ['pick', false],
    ])('answers for %s with %s', (tagName, expected) => {
      expect(pattern.isUnderStart(tagName)).toBe(expected)
    })
  })

  describe('findGroupTag', () => {
    it.each([
      ['cullgull/2026-12/lisbon-trams', 'the tag itself'],
      ['cullgull/2026-12/lisbon-trams/night', 'the tag above'],
      ['cullgull/2026-12/lisbon-trams/night/late', 'the tag two above'],
    ])('finds for %s %s', (tagName) => {
      expect(pattern.findGroupTag(tagName)).toBe('cullgull/2026-12/lisbon-trams')
    })

    it.each([
      'cullgull',
      'cullgull/2026-12',
      'cullgull/trams/one',
      'cullgull/2026-00/trams',
      'cullgull/2026-13/trams',
      'cullgull/26-12/trams',
      'pick/cullgull/2026-12/trams',
    ])('finds none for %s', (tagName) => {
      expect(pattern.findGroupTag(tagName)).toBeNull()
    })
  })

  it('leaves out cullgull/ in getShortName', () => {
    expect(pattern.getShortName('cullgull/2026-12/lisbon-trams')).toBe('2026-12/lisbon-trams')
  })

  it('gives an example that fits the shape', () => {
    expect(pattern.shape).toBe('cullgull/{year}-{month}/{title}')
    expect(pattern.findGroupTag(pattern.example)).toBe(pattern.example)
  })

  describe('buildSlug', () => {
    const inMarch = new Date(2026, 2, 31)

    it('puts the year and the month before the slug of the title', () => {
      expect(pattern.buildSlug('Night market', inMarch)).toBe('2026-03/night-market')
    })

    it('is empty when the title leaves nothing', () => {
      expect(pattern.buildSlug('!!!', inMarch)).toBe('')
    })
  })

  describe('buildUntakenSlug', () => {
    const inMarch = new Date(2026, 2, 31)

    it.each([
      ['as it is when no tag has it', ['cullgull/2026-04/trams'], '2026-03/trams'],
      ['-2 when a tag has it', ['cullgull/2026-03/trams'], '2026-03/trams-2'],
      [
        'the first free number when tags have those before',
        ['cullgull/2026-03/trams-2', 'cullgull/2026-03/trams'],
        '2026-03/trams-3',
      ],
    ])('gives the slug %s', (_, takenTagNames, expected) => {
      expect(pattern.buildUntakenSlug('Trams', inMarch, takenTagNames)).toBe(expected)
    })

    it('is empty when the title leaves nothing', () => {
      expect(pattern.buildUntakenSlug('!!!', inMarch, ['cullgull/'])).toBe('')
    })
  })

  it('puts cullgull/ before the slug in buildTagName', () => {
    expect(pattern.buildTagName('2026-12/night-market')).toBe('cullgull/2026-12/night-market')
  })

  describe('fits', () => {
    it.each([
      ['cullgull/2026-12/trams', true],
      ['cullgull/2026-12/trams/night', false],
      ['cullgull/2026-13/trams', false],
      ['cullgull/2026-12/', false],
      ['cullgull/', false],
    ])('answers for %s with %s', (tagName, expected) => {
      expect(pattern.fits(tagName)).toBe(expected)
    })
  })

  it('gives an example of a slug that fits', () => {
    expect(pattern.exampleSlug).toBe('2026-12/lisbon-trams')
    expect(pattern.fits(pattern.buildTagName(pattern.exampleSlug))).toBe(true)
  })
})
