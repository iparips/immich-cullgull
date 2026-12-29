// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { AccountReader } from '../account-reader'
import { PixelfedSession } from '../models/pixelfed-session'
import { PixelfedError } from '../pixelfed-error'

const session = new PixelfedSession('https://pixelfed.example', 'a-token')

describe('AccountReader', () => {
  describe('readProfile', () => {
    it('returns the ID and the username when the answer has both', async () => {
      const { sender, sendJson } = aFakePixelfed()
      sendJson.mockResolvedValue({ id: '1', username: 'ada', followers_count: 3 })

      const profile = await new AccountReader(sender).readProfile(session)

      expect(sendJson).toHaveBeenCalledWith(session, {
        method: 'GET',
        path: '/api/v1/accounts/verify_credentials',
      })
      expect(profile).toEqual({ id: '1', username: 'ada' })
    })

    it('throws when the answer has neither', async () => {
      const { sender, sendJson } = aFakePixelfed()
      sendJson.mockResolvedValue({})

      await expect(new AccountReader(sender).readProfile(session)).rejects.toThrow(PixelfedError)
    })
  })
})
