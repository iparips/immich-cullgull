import type { MistralView } from '../wire/models/mistral-view'
import type { SettingRepository } from './setting-repository'

const NAME = 'suggests-for-new-groups'
const YES = 'yes'
const NO = 'no'

/**
 * Keeps whether Mistral writes for new groups without being asked.
 *
 * Externals:
 * - Posting database: reads, writes
 */
export class SuggestionSettings {
  constructor(
    private readonly settings: SettingRepository,
    private readonly hasKey: boolean,
  ) {}

  /** On until it is turned off, and never on without a key. */
  read(): MistralView {
    const isOn = this.hasKey && this.settings.findValue(NAME) !== NO
    return { hasKey: this.hasKey, isOn }
  }

  saveIsOn(isOn: boolean): void {
    this.settings.saveValue(NAME, isOn ? YES : NO)
  }
}
