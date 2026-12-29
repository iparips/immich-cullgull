// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { PixelfedApp } from '../models/pixelfed-app'
import { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'
import { SignInClient } from '../sign-in-client'

const callbackUrl = 'http://posts.test/pixelfed/callback'
const app = new PixelfedApp('https://pixelfed.example', '7', 'a-secret')

describe('SignInClient', () => {
  const { sender, sendJson } = aFakePixelfed()
  const client = new SignInClient(sender, callbackUrl, () => Date.parse('2026-05-01T10:00:00Z'))

  beforeEach(() => {
    sendJson.mockReset()
  })

  describe('buildAuthorizeUrl', () => {
    it('names the app, the callback, both scopes and the state', () => {
      const url = new URL(client.buildAuthorizeUrl(app, 'a-state'))

      expect(url.origin + url.pathname).toBe('https://pixelfed.example/oauth/authorize')
      expect(Object.fromEntries(url.searchParams)).toEqual({
        client_id: '7',
        redirect_uri: callbackUrl,
        response_type: 'code',
        scope: 'read write',
        state: 'a-state',
      })
    })
  })

  describe('exchangeCode', () => {
    it('sends the form with the code, and returns the token with its expiry', async () => {
      sendJson.mockResolvedValue({ access_token: 'a-token', expires_in: 3600 })

      const token = await client.exchangeCode(app, 'a-code')

      expect(sendJson).toHaveBeenCalledWith(new PixelfedSession(app.server, null), {
        method: 'POST',
        path: '/oauth/token',
        body: {
          grant_type: 'authorization_code',
          client_id: '7',
          client_secret: 'a-secret',
          redirect_uri: callbackUrl,
          code: 'a-code',
        },
      })
      expect(token).toEqual({ token: 'a-token', expiresAt: '2026-05-01T11:00:00.000Z' })
    })

    it.each([{ access_token: 'a-token' }, { expires_in: 3600 }, null])(
      'throws when the answer lacks the token or its lifetime: %j',
      async (answer) => {
        sendJson.mockResolvedValue(answer)

        await expect(client.exchangeCode(app, 'a-code')).rejects.toThrow(PixelfedError)
      },
    )
  })
})
