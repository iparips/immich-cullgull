// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { AppRegistrar } from '../app-registrar'
import { PixelfedApp } from '../models/pixelfed-app'
import { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'

const server = 'https://pixelfed.example'
const callbackUrl = 'http://posts.test/pixelfed/callback'

describe('AppRegistrar', () => {
  const { sender, sendJson } = aFakePixelfed()
  const registrar = new AppRegistrar(sender, callbackUrl)

  beforeEach(() => {
    sendJson.mockReset().mockResolvedValue(null)
  })

  describe('register', () => {
    it('sends the name, the callback address and the scopes, and returns the app', async () => {
      sendJson.mockResolvedValue({ client_id: '7', client_secret: 'a-secret' })

      const app = await registrar.register(server)

      expect(sendJson).toHaveBeenCalledWith(new PixelfedSession(server, null), {
        method: 'POST',
        path: '/api/v1/apps',
        body: { client_name: 'Cullgull', redirect_uris: callbackUrl, scopes: 'read write' },
      })
      expect(app).toEqual({ server, clientId: '7', secret: 'a-secret', wasAccepted: false })
    })

    it.each([{ client_id: '7' }, { client_secret: 'a-secret' }, null])(
      'throws when the answer lacks an ID or a secret: %j',
      async (answer) => {
        sendJson.mockResolvedValue(answer)

        await expect(registrar.register(server)).rejects.toThrow(PixelfedError)
      },
    )
  })

  describe('findRefusal', () => {
    const app = new PixelfedApp(server, '7', 'a-secret')

    it('sends the test form with a made-up code', async () => {
      await registrar.findRefusal(app)

      expect(sendJson).toHaveBeenCalledWith(new PixelfedSession(server, null), {
        method: 'POST',
        path: '/oauth/token',
        body: {
          grant_type: 'authorization_code',
          client_id: '7',
          client_secret: 'a-secret',
          redirect_uri: callbackUrl,
          code: 'cullgull-check',
        },
      })
    })

    it('returns the error when the server does not know the app', async () => {
      const error = new PixelfedError('No', 401, 'invalid_client')
      sendJson.mockRejectedValue(error)

      expect(await registrar.findRefusal(app)).toBe(error)
    })

    it('returns null when the server refuses only the code', async () => {
      sendJson.mockRejectedValue(new PixelfedError('No', 400, 'invalid_grant'))

      expect(await registrar.findRefusal(app)).toBeNull()
    })

    it.each([
      ['does not answer', new PixelfedError('No answer', null)],
      ['fails', new PixelfedError('Broken', 500)],
    ])('throws when the server %s', async (_, error) => {
      sendJson.mockRejectedValue(error)

      await expect(registrar.findRefusal(app)).rejects.toBe(error)
    })

    it('passes on an error that is not from the server', async () => {
      const error = new TypeError('A bug')
      sendJson.mockRejectedValue(error)

      await expect(registrar.findRefusal(app)).rejects.toBe(error)
    })
  })
})
