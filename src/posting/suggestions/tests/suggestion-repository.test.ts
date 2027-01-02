// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aDatabaseWithTrams } from '../../testUtils/a-publishing-side'
import { SuggestionRepository } from '../suggestion-repository'

describe('SuggestionRepository', () => {
  describe('listSuggestions', () => {
    it('does not list a new post', () => {
      expect(new SuggestionRepository(aDatabaseWithTrams()).listSuggestions()).toEqual([])
    })
  })
})
