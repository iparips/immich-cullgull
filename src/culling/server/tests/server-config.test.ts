// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MistralSettings } from '../../../shared/mistral'
import { ServerConfig } from '../server-config'

const env = { IMMICH_SERVER_URL: 'http://immich.test', IMMICH_API_KEY: 'key' }

describe('ServerConfig', () => {
  describe('buildFromEnv', () => {
    it('returns the address and key when both are present', () => {
      const config = ServerConfig.buildFromEnv(env)

      expect([config.immichUrl, config.apiKey]).toEqual(['http://immich.test', 'key'])
    })

    it('gives an address the container can reach when it names localhost in a container', () => {
      const containerEnv = {
        CULLGULL_IN_CONTAINER: '1',
        IMMICH_SERVER_URL: 'http://localhost:2283',
      }

      const config = ServerConfig.buildFromEnv({ ...env, ...containerEnv })

      expect(config.immichUrl).toBe('http://host.docker.internal:2283')
    })

    it.each([
      ['IMMICH_SERVER_URL', undefined],
      ['IMMICH_API_KEY', '  '],
    ])('throws naming %s and pointing at .env.example when it is %j', (name, value) => {
      expect(() => ServerConfig.buildFromEnv({ ...env, [name]: value })).toThrow(
        `${name} is missing. Copy .env.example to .env and fill it in.`,
      )
    })

    it.each([undefined, ' '])('gives a budget of 400 megapixels when the limit is %j', (limit) => {
      const config = ServerConfig.buildFromEnv({ ...env, FULL_SIZE_MEMORY_GB: limit })

      expect(config.fullSizePixelBudget).toBe(400_000_000)
    })

    it('gives the pixels a memory limit holds when one is set', () => {
      const config = ServerConfig.buildFromEnv({ ...env, FULL_SIZE_MEMORY_GB: '0.8' })

      expect(config.fullSizePixelBudget).toBe(200_000_000)
    })

    it.each(['0', '-1', 'lots', 'Infinity'])(
      'throws naming the memory limit and what it takes when it is %s',
      (limit) => {
        expect(() => ServerConfig.buildFromEnv({ ...env, FULL_SIZE_MEMORY_GB: limit })).toThrow(
          `FULL_SIZE_MEMORY_GB is "${limit}". It takes a number of gigabytes above zero, such as 1.6.`,
        )
      },
    )

    it.each([undefined, ' '])('gives no Mistral settings when the key is %j', (key) => {
      const config = ServerConfig.buildFromEnv({ ...env, MISTRAL_API_KEY: key })

      expect(config.mistral).toBeNull()
    })

    it.each([undefined, ' '])('gives the key and the default model when it is %j', (model) => {
      const mistralEnv = { MISTRAL_API_KEY: 'mistral-key', MISTRAL_MODEL: model }

      const config = ServerConfig.buildFromEnv({ ...env, ...mistralEnv })

      expect(config.mistral).toEqual(new MistralSettings('mistral-key', 'deepseek-v4-1-flash-1017'))
    })

    it('gives the model that is set', () => {
      const mistralEnv = { MISTRAL_API_KEY: 'mistral-key', MISTRAL_MODEL: 'another-model' }

      const config = ServerConfig.buildFromEnv({ ...env, ...mistralEnv })

      expect(config.mistral).toEqual(new MistralSettings('mistral-key', 'another-model'))
    })
  })
})
