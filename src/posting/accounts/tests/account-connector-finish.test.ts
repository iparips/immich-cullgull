// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { PixelfedError, PixelfedRefusal } from '../../pixelfed'
import { PixelfedApp } from '../../pixelfed/models/pixelfed-app'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import { aConnector, type Answers, SERVER } from './a-connector'

const PROFILE_PATH = '/api/v1/accounts/verify_credentials'
const ANSWERS: Answers = {
  '/oauth/token': { access_token: 'a-token', expires_in: 3600 },
  [PROFILE_PATH]: { id: '1', username: 'ada' },
  '/api/v2/instance': {
    configuration: {
      statuses: { max_characters: 500, max_media_attachments: 4 },
      media_attachments: { image_size_limit: 15_000_000 },
    },
  },
  '/api/v2.1/config': { limits: { media: { max_alt_text_length: 1000 } } },
}
const NOT_STARTED =
  'That sign-in was not started here, or took more than 10 minutes. Connect again.'

/** A connector with an app stored and a sign-in under way. */
async function aStartedSignIn(answers: Answers = {}) {
  const parts = await aConnector({ ...ANSWERS, ...answers })
  await parts.apps.save(new PixelfedApp(SERVER, '7', 'a-secret'))
  const state = parts.signIns.begin(SERVER)
  return { ...parts, approval: new URLSearchParams({ state, code: 'a-code' }), state }
}

describe('AccountConnector', () => {
  describe('finish', () => {
    it('records that the sign-in was not started here, and sends nothing, when the state is unknown', async () => {
      const { connector, signIns, listPaths } = await aStartedSignIn()

      const account = await connector.finish(new URLSearchParams({ state: 'x', code: 'a-code' }))

      expect(listPaths()).toEqual([])
      expect([account, signIns.getFailure()]).toEqual([null, NOT_STARTED])
    })

    it('records that, naming the server, when the user denied access', async () => {
      const { connector, signIns, state } = await aStartedSignIn()

      const account = await connector.finish(new URLSearchParams({ state, error: 'access_denied' }))

      expect([account, signIns.getFailure()]).toEqual([
        null,
        'You did not approve access on pixelfed.example.',
      ])
    })

    it('saves the account with its limits and expiry, and returns it, when the code is accepted', async () => {
      const { connector, accounts, approval } = await aStartedSignIn()

      const account = await connector.finish(approval)

      expect(account).toEqual({
        server: SERVER,
        id: '1',
        username: 'ada',
        expiresAt: '2026-05-01T11:00:00.000Z',
        limits: {
          maxCharacters: 500,
          maxPhotos: 4,
          maxPhotoBytes: 15_000_000,
          maxAltCharacters: 1000,
        },
      })
      expect(accounts.find()).toEqual(account)
      expect((await accounts.openSession())?.token).toBe('a-token')
    })

    it.each(['/oauth/token', PROFILE_PATH, '/api/v2/instance'])(
      "records the server's words and keeps the account before when it refuses %s",
      async (path) => {
        const refusal = PixelfedRefusal.build(SERVER, 422, { message: 'Not today.' })
        const { connector, accounts, signIns, approval } = await aStartedSignIn({ [path]: refusal })
        const accountBefore = aPixelfedAccount({ username: 'grace' })
        await accounts.save(accountBefore, 'an-older-token')

        const account = await connector.finish(approval)

        expect([account, signIns.getFailure()]).toEqual([
          null,
          'pixelfed.example did not finish the sign-in. It said: Not today.',
        ])
        expect(accounts.find()).toEqual(accountBefore)
      },
    )

    it('records that the server could not be reached when it does not answer', async () => {
      const { connector, signIns, approval } = await aStartedSignIn({
        '/oauth/token': PixelfedError.unreachable(SERVER),
      })

      await connector.finish(approval)

      expect(signIns.getFailure()).toBe('Could not reach pixelfed.example.')
    })

    it('records that the key file is missing when it went since the start', async () => {
      const { connector, deleteKey, signIns, approval } = await aStartedSignIn()
      await deleteKey()

      await connector.finish(approval)

      expect(signIns.getFailure()).toBe(
        'secrets/posting.key is missing. Run make start, then connect again.',
      )
    })

    it('records that the sign-in must start again when its app is gone', async () => {
      const { connector, signIns } = await aConnector(ANSWERS)
      const state = signIns.begin(SERVER)

      await connector.finish(new URLSearchParams({ state, code: 'a-code' }))

      expect(signIns.getFailure()).toBe(NOT_STARTED)
    })

    it('passes on an error that neither side explains', async () => {
      const error = new TypeError('A bug')
      const { connector, approval } = await aStartedSignIn({ '/oauth/token': error })

      await expect(connector.finish(approval)).rejects.toBe(error)
    })
  })
})
