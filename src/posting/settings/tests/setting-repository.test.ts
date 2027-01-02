// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { SettingRepository } from '../setting-repository'

describe('SettingRepository', () => {
  it('gives null when the setting was never saved', () => {
    expect(new SettingRepository(openTestDatabase()).findValue('zone')).toBeNull()
  })

  it('gives the last value when it was saved twice', () => {
    const settings = new SettingRepository(openTestDatabase())

    settings.saveValue('zone', 'Europe/Paris')
    settings.saveValue('zone', 'Asia/Tokyo')

    expect(settings.findValue('zone')).toBe('Asia/Tokyo')
  })
})
