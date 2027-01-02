// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import type { SqlDatabase } from '../../store'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { buildViewStores } from '../../testUtils/view-stores'

describe('SuggestionSettings', () => {
  let database: SqlDatabase
  const readWith = (hasKey: boolean) => buildViewStores(database, hasKey).suggestionSettings.read()

  beforeEach(() => {
    database = openTestDatabase()
  })

  describe('read', () => {
    it('is on when it was never saved', () => {
      expect(readWith(true)).toEqual({ hasKey: true, isOn: true })
    })

    it('is off when it was turned off', () => {
      buildViewStores(database, true).suggestionSettings.saveIsOn(false)

      expect(readWith(true)).toEqual({ hasKey: true, isOn: false })
    })

    it('is off when there is no key, whatever was saved', () => {
      buildViewStores(database, true).suggestionSettings.saveIsOn(true)

      expect(readWith(false)).toEqual({ hasKey: false, isOn: false })
    })
  })
})
