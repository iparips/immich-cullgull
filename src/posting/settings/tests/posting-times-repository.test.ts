// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { PostingTimes } from '../models/posting-times'
import { PostingTimesRepository } from '../posting-times-repository'

describe('PostingTimesRepository', () => {
  it('finds null when nothing was saved', () => {
    expect(new PostingTimesRepository(openTestDatabase()).find()).toBeNull()
  })

  it('finds the second when saved twice', () => {
    const repository = new PostingTimesRepository(openTestDatabase())
    repository.save(new PostingTimes([1, 3], '18:00', 'Europe/Paris'))

    repository.save(new PostingTimes([5], '07:30', 'Australia/Sydney'))

    expect(repository.find()).toEqual({
      weekdays: [5],
      clockTime: '07:30',
      timeZone: 'Australia/Sydney',
    })
  })
})
