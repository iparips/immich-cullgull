// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LimitsReader, PixelfedError } from '../../pixelfed'
import { TokenCipher } from '../../secrets'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aPixelfedAccount, aServerLimits } from '../../testUtils/a-pixelfed-account'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AccountRepository } from '../account-repository'
import { LimitsRefresher } from '../limits-refresher'

describe('LimitsRefresher', () => {
  describe('refresh', () => {
    const limitsReader = new LimitsReader(aFakePixelfed().sender)
    const readLimits = vi.spyOn(limitsReader, 'readLimits')
    let accounts: AccountRepository
    let refresher: LimitsRefresher

    beforeEach(async () => {
      readLimits.mockReset()
      accounts = new AccountRepository(openTestDatabase(), new TokenCipher(await aKeyFile()))
      refresher = new LimitsRefresher(accounts, limitsReader)
    })

    describe('when an account is connected', () => {
      beforeEach(() =>
        accounts.save(
          aPixelfedAccount({
            server: 'https://pixelfed.example',
            limits: aServerLimits({ maxPhotos: 4 }),
          }),
          'a-token',
        ),
      )

      it('saves the limits its server gives', async () => {
        readLimits.mockResolvedValue(aServerLimits({ maxPhotos: 20 }))

        const error = await refresher.refresh()

        expect(readLimits).toHaveBeenCalledWith('https://pixelfed.example')
        expect(error).toBeNull()
        expect(accounts.find()?.limits.maxPhotos).toBe(20)
      })

      it('returns the error and keeps the limits when the server fails', async () => {
        const failure = new PixelfedError('Could not reach pixelfed.example.', null)
        readLimits.mockRejectedValue(failure)

        expect(await refresher.refresh()).toBe(failure)
        expect(accounts.find()?.limits.maxPhotos).toBe(4)
      })

      it('leaves the limits of an account connected while the server was answering', async () => {
        const other = aPixelfedAccount({
          server: 'https://other.example',
          limits: aServerLimits({ maxPhotos: 10 }),
        })
        readLimits.mockImplementation(async () => {
          await accounts.save(other, 'another-token')
          return aServerLimits({ maxPhotos: 20 })
        })

        await refresher.refresh()

        expect(accounts.find()).toEqual(other)
      })

      it('throws any other error', async () => {
        readLimits.mockRejectedValue(new TypeError('No'))

        await expect(refresher.refresh()).rejects.toThrow(TypeError)
      })
    })

    it('returns null and asks nothing when no account is connected', async () => {
      expect(await refresher.refresh()).toBeNull()
      expect(readLimits).not.toHaveBeenCalled()
    })
  })
})
