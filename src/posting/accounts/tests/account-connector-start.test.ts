// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import { PixelfedError, PixelfedRefusal } from '../../pixelfed'
import { PixelfedApp } from '../../pixelfed/models/pixelfed-app'
import { aConnector, APP_ANSWER, KNOWN_APP, SERVER, UNKNOWN_APP } from './a-connector'

const storedApp = new PixelfedApp(SERVER, '6', 'an-older-secret', true)

describe('AccountConnector', () => {
  describe('start', () => {
    it('refuses, having sent nothing, when the address cannot be used', async () => {
      const { connector, listPaths } = await aConnector({})

      await expect(connector.start('http://pixelfed.example')).rejects.toThrow(
        new PostingRefusal("Type your server's address, such as pixelfed.example."),
      )
      expect(listPaths()).toEqual([])
    })

    it('does not register again when the server knows the stored app', async () => {
      const { connector, apps, signIns, listPaths } = await aConnector({
        '/oauth/token': KNOWN_APP,
      })
      await apps.save(storedApp)

      await connector.start('pixelfed.example')

      expect(listPaths()).toEqual(['/oauth/token'])
      expect(signIns.getApprovalUrl()).toContain('client_id=6&')
    })

    it('registers, saves the app and the address to approve at when no app is stored', async () => {
      const { connector, apps, signIns } = await aConnector({
        '/api/v1/apps': APP_ANSWER,
        '/oauth/token': KNOWN_APP,
      })

      await connector.start('pixelfed.example')

      expect(await apps.find(SERVER)).toEqual({
        server: SERVER,
        clientId: '7',
        secret: 'a-secret',
        wasAccepted: true,
      })
      expect(signIns.getApprovalUrl()).toMatch(
        /^https:\/\/pixelfed\.example\/oauth\/authorize\?client_id=7&/,
      )
    })

    it('registers a new app when the server refuses one it accepted before', async () => {
      const { connector, apps, signIns } = await aConnector({
        '/api/v1/apps': APP_ANSWER,
        '/oauth/token': [UNKNOWN_APP, KNOWN_APP],
      })
      await apps.save(storedApp)

      await connector.start('pixelfed.example')

      expect(signIns.getApprovalUrl()).toContain('client_id=7&')
    })

    describe('when the server refuses the new app', () => {
      const answers = { '/api/v1/apps': APP_ANSWER, '/oauth/token': UNKNOWN_APP }

      it('refuses, quoting the server', async () => {
        const { connector } = await aConnector(answers)

        await expect(connector.start('pixelfed.example')).rejects.toThrow(
          new PostingRefusal(
            'pixelfed.example registered Cullgull, but does not let it sign anyone in yet. An administrator may have to approve it first. It said: Client authentication failed',
          ),
        )
      })

      it('keeps the app for the next try', async () => {
        const { connector, apps } = await aConnector(answers)

        await connector.start('pixelfed.example').catch(() => null)

        expect((await apps.find(SERVER))?.clientId).toBe('7')
      })

      it('keeps waiting for it, and signs in with it once it is approved', async () => {
        const { connector, signIns, listPaths } = await aConnector({
          '/api/v1/apps': APP_ANSWER,
          '/oauth/token': [UNKNOWN_APP, UNKNOWN_APP, KNOWN_APP],
        })
        await connector.start('pixelfed.example').catch(() => null)

        await expect(connector.start('pixelfed.example')).rejects.toThrow('may have to approve it')
        await connector.start('pixelfed.example')

        expect(listPaths().filter((path) => path === '/api/v1/apps')).toEqual(['/api/v1/apps'])
        expect(signIns.getApprovalUrl()).toContain('client_id=7&')
      })
    })

    it.each([
      [
        'quoting the server',
        { error: 'Registration is closed' },
        'pixelfed.example refused Cullgull as an app. It said: Registration is closed',
      ],
      ['with nothing to quote', {}, 'pixelfed.example refused Cullgull as an app.'],
    ])('refuses, %s, when it refuses the registration', async (_, answer, message) => {
      const { connector } = await aConnector({
        '/api/v1/apps': PixelfedRefusal.build(SERVER, 403, answer),
      })

      await expect(connector.start('pixelfed.example')).rejects.toThrow(new PostingRefusal(message))
    })

    it('passes on the error when the server does not answer', async () => {
      const error = PixelfedError.unreachable(SERVER)
      const { connector } = await aConnector({ '/api/v1/apps': error })

      await expect(connector.start('pixelfed.example')).rejects.toBe(error)
    })

    it('refuses before registering when the key file is missing', async () => {
      const { connector, deleteKey, listPaths } = await aConnector({})
      await deleteKey()

      await expect(connector.start('pixelfed.example')).rejects.toThrow(PostingRefusal)
      expect(listPaths()).toEqual([])
    })
  })
})
