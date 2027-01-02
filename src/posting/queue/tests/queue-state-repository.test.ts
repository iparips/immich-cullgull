// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { QueueState } from '../models/queue-state'
import { QueueStateRepository } from '../queue-state-repository'

describe('QueueStateRepository', () => {
  it('finds a Queue that runs, with nothing counted and no account, when nothing was saved', () => {
    expect(new QueueStateRepository(openTestDatabase()).find()).toEqual({
      pausedBy: null,
      countFrom: null,
      account: null,
    })
  })

  it('finds the second when saved twice', () => {
    const states = new QueueStateRepository(openTestDatabase())
    states.save(new QueueState('user', null, null))

    const account = { server: 'https://pixelfed.example', id: '1' }
    states.save(new QueueState('access', '2027-01-02T10:00:00.000Z', account))

    expect(states.find()).toEqual({
      pausedBy: 'access',
      countFrom: '2027-01-02T10:00:00.000Z',
      account: { server: 'https://pixelfed.example', id: '1' },
    })
  })
})
