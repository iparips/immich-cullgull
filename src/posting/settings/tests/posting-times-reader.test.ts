import { describe, expect, it } from 'vitest'
import { BadRequest } from '../../../shared/server'
import { PostingTimesReader } from '../posting-times-reader'

describe('PostingTimesReader', () => {
  describe('read', () => {
    const body = { weekdays: [1], clockTime: '18:00', timeZone: 'Europe/Paris' }

    it('gives each day once, ascending, when they come out of order and twice', () => {
      expect(PostingTimesReader.read({ ...body, weekdays: [5, 1, 5, 0] })).toEqual({
        weekdays: [0, 1, 5],
        clockTime: '18:00',
        timeZone: 'Europe/Paris',
      })
    })

    it('gives an empty list when no day is chosen', () => {
      expect(PostingTimesReader.read({ ...body, weekdays: [] }).weekdays).toEqual([])
    })

    it.each([
      ['a day of 7', { ...body, weekdays: [7] }],
      ['a time of 24:00', { ...body, clockTime: '24:00' }],
      ['a time of 9:00', { ...body, clockTime: '9:00' }],
      ['a zone that does not exist', { ...body, timeZone: 'Mars/Base' }],
      ['no days', { clockTime: '18:00', timeZone: 'Europe/Paris' }],
      ['no body', null],
    ])('throws BadRequest when it holds %s', (_, sent) => {
      expect(() => PostingTimesReader.read(sent)).toThrow(BadRequest)
    })
  })
})
