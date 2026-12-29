// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { ImageReader, ImmichRequestSender } from '../../../shared/immich'
import { MistralSettings } from '../../../shared/mistral'
import { WeeklyPicksReader } from '../../server'
import { WeeklyPicksReaderFactory } from '../weekly-picks-reader-factory'

describe('WeeklyPicksReaderFactory', () => {
  describe('build', () => {
    const imageReader = new ImageReader(
      new ImmichRequestSender('http://immich.test', 'key', vi.fn()),
    )

    it('returns null when there are no Mistral settings', () => {
      expect(WeeklyPicksReaderFactory.build(null, imageReader, vi.fn())).toBeNull()
    })

    it('returns a reader when there are', () => {
      const settings = new MistralSettings('key', 'a-model')

      const reader = WeeklyPicksReaderFactory.build(settings, imageReader, vi.fn())

      expect(reader).toBeInstanceOf(WeeklyPicksReader)
    })
  })
})
