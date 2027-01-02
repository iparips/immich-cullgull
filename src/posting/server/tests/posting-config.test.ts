// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MistralSettings } from '../../../shared/mistral'
import { PostingConfig } from '../posting-config'

describe('PostingConfig', () => {
  describe('buildFromEnv', () => {
    it.each([undefined, ' '])('returns null when the key is %j', (POSTING_IMMICH_API_KEY) => {
      expect(PostingConfig.buildFromEnv({ POSTING_IMMICH_API_KEY }, 2285)).toBeNull()
    })

    it('gives the reachable address, the key and the bare name when in a container', () => {
      const env = {
        POSTING_IMMICH_API_KEY: 'a-key',
        IMMICH_SERVER_URL: 'http://localhost:2283',
        CULLGULL_IN_CONTAINER: '1',
      }

      expect(PostingConfig.buildFromEnv(env, 2285)).toEqual({
        immichUrl: 'http://host.docker.internal:2283',
        immichApiKey: 'a-key',
        host: 'posts.cullgull.localhost',
        mistral: null,
      })
    })

    it("holds Mistral's settings when its key is set", () => {
      const env = { POSTING_IMMICH_API_KEY: 'a-key', MISTRAL_API_KEY: 'b', MISTRAL_MODEL: 'c' }

      const config = PostingConfig.buildFromEnv(env, 2285)

      expect(config?.mistral).toEqual(new MistralSettings('b', 'c'))
    })
  })
})
