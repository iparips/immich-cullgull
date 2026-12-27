import { describe, expect, it, vi } from 'vitest'
import { KeyNames } from '../key-names'
import { Shortcut } from '../shortcut'

describe('KeyNames', () => {
  describe('describe', () => {
    it.each([
      [['p'], 'P'],
      [['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], '← → ↑ ↓'],
      [['Shift+ArrowLeft'], 'Shift+←'],
      [['Escape'], 'Escape'],
      [[' '], 'Space'],
      [['+', '='], '+'],
      [['+', '-', '0'], '+ - 0'],
    ])('reads %j as "%s"', (keys, expected) => {
      const shortcut = new Shortcut('Any', Object.fromEntries(keys.map((key) => [key, vi.fn()])))

      expect(KeyNames.describe(shortcut)).toBe(expected)
    })
  })
})
