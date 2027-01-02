// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BadRequest } from '../../../../shared/server'
import {
  type AccountConnector,
  type AccountStatusReader,
  SignInRepository,
} from '../../../accounts'
import type { QueueSwitch } from '../../../queue'
import { aPixelfedAccount } from '../../../testUtils/a-pixelfed-account'
import { ConnectionController } from '../connection-controller'
import { PostingRouter } from '../posting-router'

describe('ConnectionController', () => {
  const connector = {
    start: vi.fn<AccountConnector['start']>(),
    finish: vi.fn<AccountConnector['finish']>(),
  }
  const statusReader = { read: vi.fn<AccountStatusReader['read']>() }
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
  const queueSwitch = { handleSignIn: vi.fn<QueueSwitch['handleSignIn']>() }
  let signIns: SignInRepository

  const send = async (path: string, init: RequestInit = {}) => {
    const { routes } = new ConnectionController(
      connector as unknown as AccountConnector,
      statusReader as unknown as AccountStatusReader,
      signIns,
      { logger, queueSwitch: queueSwitch as unknown as QueueSwitch },
    )
    const answer = await new PostingRouter(routes).handle(
      new Request(`http://posts.test${path}`, init),
    )
    return answer as Response
  }
  const readRedirect = ({ status, headers }: Response) => [status, headers.get('location')]

  beforeEach(() => {
    vi.resetAllMocks()
    signIns = new SignInRepository(() => 0)
  })

  describe('POST /api/sign-in', () => {
    it('answers 204 once the sign-in has started', async () => {
      const response = await send('/api/sign-in', {
        method: 'POST',
        body: '{"server":"pixelfed.example"}',
      })

      expect(connector.start).toHaveBeenCalledWith('pixelfed.example')
      expect(response.status).toBe(204)
    })

    it.each(['{}', 'null', 'not JSON'])('throws BadRequest when the body is %s', async (body) => {
      await expect(send('/api/sign-in', { method: 'POST', body })).rejects.toThrow(BadRequest)
    })
  })

  describe('GET /api/sign-in/approval', () => {
    it('redirects to the address to approve at', async () => {
      signIns.begin('https://pixelfed.example')
      signIns.saveApprovalUrl('https://pixelfed.example/oauth/authorize?state=a-state')

      expect(readRedirect(await send('/api/sign-in/approval'))).toEqual([
        303,
        'https://pixelfed.example/oauth/authorize?state=a-state',
      ])
    })

    it('redirects to the page when no sign-in is under way', async () => {
      expect(readRedirect(await send('/api/sign-in/approval'))).toEqual([303, '/'])
    })
  })

  describe('GET /pixelfed/callback', () => {
    it("redirects to the page and logs the account's ID when connected", async () => {
      connector.finish.mockResolvedValue(aPixelfedAccount({ id: '42' }))

      const response = await send('/pixelfed/callback?code=a-code&state=a-state')

      expect(connector.finish).toHaveBeenCalledWith(
        new URLSearchParams({ code: 'a-code', state: 'a-state' }),
      )
      expect(logger.info.mock.calls).toEqual([['Pixelfed connected: account 42']])
      expect(readRedirect(response)).toEqual([303, '/'])
    })

    it('tells the Queue, once the account is saved', async () => {
      connector.finish.mockImplementation(() => {
        expect(queueSwitch.handleSignIn).not.toHaveBeenCalled()
        return Promise.resolve(aPixelfedAccount())
      })

      await send('/pixelfed/callback')

      expect(queueSwitch.handleSignIn).toHaveBeenCalledOnce()
    })

    it('redirects to the page and logs nothing when not connected', async () => {
      connector.finish.mockResolvedValue(null)

      const response = await send('/pixelfed/callback')

      expect(logger.info).not.toHaveBeenCalled()
      expect(queueSwitch.handleSignIn).not.toHaveBeenCalled()
      expect(readRedirect(response)).toEqual([303, '/'])
    })
  })

  describe('GET /api/connection', () => {
    it('returns the view', async () => {
      const view = { account: null, signInFailure: 'No answer.' }
      statusReader.read.mockResolvedValue(view)

      expect(await (await send('/api/connection')).json()).toEqual(view)
    })
  })
})
