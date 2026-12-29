// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { RequestGuard } from '../request-guard'

const own = 'localhost:2285'
const guard = new RequestGuard([own, '127.0.0.1:2285'], 'the culling page')
const findReason = (method: string, headers: Record<string, string>) =>
  guard.findRefusalReason(new Request(`http://${own}/`, { method, headers }))

describe('RequestGuard', () => {
  describe('findRefusalReason', () => {
    it('refuses when Host is another name, as after a DNS trick', () => {
      expect(findReason('GET', { host: 'evil.test:2285' })).toBe(
        'This address is not the culling page.',
      )
    })

    it.each<Record<string, string>>([
      { host: own },
      { host: '127.0.0.1:2285', origin: 'http://evil.test' },
    ])('allows a GET with the right Host, whatever its Origin: %j', (headers) => {
      expect(findReason('GET', headers)).toBeNull()
    })

    it("allows a change from the page's own Origin", () => {
      expect(findReason('PUT', { host: own, origin: `http://${own}` })).toBeNull()
    })

    it('allows a change when Host and Origin both name an extra host with no port', () => {
      const guardWithExtraHost = new RequestGuard(['cullgull.localhost'], 'the culling page')
      const headers = { host: 'cullgull.localhost', origin: 'http://cullgull.localhost' }
      const request = new Request('http://cullgull.localhost/', { method: 'PUT', headers })

      expect(guardWithExtraHost.findRefusalReason(request)).toBeNull()
    })

    it.each<Record<string, string>>([{ origin: 'http://evil.test' }, {}])(
      'refuses a change whose Origin is another or absent: %j',
      (headers) => {
        expect(findReason('POST', { host: own, ...headers })).toBe(
          'Only the culling page itself may make changes.',
        )
      },
    )

    it('names the page it was built for in both refusals', () => {
      const guardOfAnotherPage = new RequestGuard([own], 'the Posts page')
      const readFromElsewhere = new Request(`http://${own}/`, { headers: { host: 'evil.test' } })
      const changeFromElsewhere = new Request(`http://${own}/`, {
        method: 'POST',
        headers: { host: own, origin: 'http://evil.test' },
      })

      expect([
        guardOfAnotherPage.findRefusalReason(readFromElsewhere),
        guardOfAnotherPage.findRefusalReason(changeFromElsewhere),
      ]).toEqual([
        'This address is not the Posts page.',
        'Only the Posts page itself may make changes.',
      ])
    })
  })
})
