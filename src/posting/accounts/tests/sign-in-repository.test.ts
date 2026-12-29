// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { SignInRepository } from '../sign-in-repository'

const server = 'https://pixelfed.example'
const approvalUrl = 'https://pixelfed.example/oauth/authorize?state=a-state'
const TEN_MINUTES_MS = 600_000

describe('SignInRepository', () => {
  let now: number
  let repository: SignInRepository

  beforeEach(() => {
    now = 1000
    repository = new SignInRepository(() => now)
  })

  describe('begin', () => {
    it('returns a new value each time', () => {
      expect(repository.begin(server)).not.toBe(repository.begin(server))
    })

    it('forgets the failure recorded before', () => {
      repository.recordFailure('No answer.')
      expect(repository.getFailure()).toBe('No answer.')

      repository.begin(server)

      expect(repository.getFailure()).toBeNull()
    })
  })

  describe('take', () => {
    it('returns the server the first time, and null the second', () => {
      const state = repository.begin(server)

      expect([repository.take(state), repository.take(state)]).toEqual([server, null])
    })

    it('forgets a failure recorded while the sign-in was under way', () => {
      const state = repository.begin(server)
      repository.recordFailure('No answer.')

      repository.take(state)

      expect(repository.getFailure()).toBeNull()
    })

    it('returns null after 10 minutes', () => {
      const state = repository.begin(server)
      now += TEN_MINUTES_MS

      expect(repository.take(state)).toBeNull()
    })

    it('returns null for a value never begun, and leaves the sign-in under way', () => {
      const state = repository.begin(server)

      expect([repository.take('made-up'), repository.take(state)]).toEqual([null, server])
    })
  })

  describe('getApprovalUrl', () => {
    it('returns null when none is saved', () => {
      repository.saveApprovalUrl(approvalUrl)
      repository.begin(server)

      expect(repository.getApprovalUrl()).toBeNull()
    })

    describe('when one is saved', () => {
      let state: string

      beforeEach(() => {
        state = repository.begin(server)
        repository.saveApprovalUrl(approvalUrl)
      })

      it('returns it', () => {
        expect(repository.getApprovalUrl()).toBe(approvalUrl)
      })

      it('returns null once the sign-in is taken', () => {
        repository.take(state)

        expect(repository.getApprovalUrl()).toBeNull()
      })

      it('returns null after 10 minutes', () => {
        now += TEN_MINUTES_MS

        expect(repository.getApprovalUrl()).toBeNull()
      })
    })
  })
})
