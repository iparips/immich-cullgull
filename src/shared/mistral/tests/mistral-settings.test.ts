// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MistralSettings } from '../mistral-settings'

describe('MistralSettings', () => {
  describe('buildFromEnv', () => {
    it.each([undefined, ' '])('gives null when the key is %j', (key) => {
      expect(MistralSettings.buildFromEnv({ MISTRAL_API_KEY: key })).toBeNull()
    })

    it.each([undefined, ' '])('gives the key and the default model when it is %j', (model) => {
      const env = { MISTRAL_API_KEY: 'mistral-key', MISTRAL_MODEL: model }

      expect(MistralSettings.buildFromEnv(env)).toEqual(
        new MistralSettings('mistral-key', 'deepseek-v4-1-flash-1017'),
      )
    })

    it('gives the model that is set', () => {
      const env = { MISTRAL_API_KEY: 'mistral-key', MISTRAL_MODEL: 'another-model' }

      expect(MistralSettings.buildFromEnv(env)).toEqual(
        new MistralSettings('mistral-key', 'another-model'),
      )
    })
  })
})
