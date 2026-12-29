// @vitest-environment node
import { rm } from 'node:fs/promises'
import { beforeEach, describe, expect, it } from 'vitest'
import { TokenCipher } from '../../secrets'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AccountRepository } from '../account-repository'
import { AccountStatusReader } from '../account-status-reader'
import { SignInRepository } from '../sign-in-repository'

const nowFn = () => Date.parse('2026-05-01T10:00:00.000Z')

describe('AccountStatusReader', () => {
  describe('read', () => {
    let keyFile: string
    let accounts: AccountRepository
    let signIns: SignInRepository
    let reader: AccountStatusReader

    beforeEach(async () => {
      keyFile = await aKeyFile()
      accounts = new AccountRepository(openTestDatabase(), new TokenCipher(keyFile))
      signIns = new SignInRepository(nowFn)
      reader = new AccountStatusReader(accounts, signIns, nowFn)
    })

    it('gives no account, with the last failure, when none is connected', async () => {
      signIns.recordFailure('You did not approve access on pixelfed.example.')

      expect(await reader.read()).toEqual({
        account: null,
        signInFailure: 'You did not approve access on pixelfed.example.',
      })
    })

    it.each([
      ['connected', 'it expires in 15 days', '2026-05-16T10:00:00.000Z'],
      ['expiring', 'it expires in exactly 14 days', '2026-05-15T10:00:00.000Z'],
      ['expired', 'its expiry has passed', '2026-05-01T10:00:00.000Z'],
    ])('gives the account as %s when %s', async (state, _, expiresAt) => {
      await accounts.save(aPixelfedAccount({ username: 'ada', expiresAt }), 'a-token')

      expect(await reader.read()).toEqual({
        account: { username: 'ada', server: 'pixelfed.example', expiresAt, state },
        signInFailure: null,
      })
    })

    it('gives the account as unreadable when its token cannot be opened, though it expired', async () => {
      const expired = aPixelfedAccount({ expiresAt: '2026-04-01T10:00:00.000Z' })
      await accounts.save(expired, 'a-token')
      await rm(keyFile)

      expect((await reader.read()).account?.state).toBe('unreadable')
    })
  })
})
