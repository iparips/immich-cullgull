import { describe, expect, it } from 'vitest'
import { PhotoMenuTarget } from '../photo-menu-target'

describe('PhotoMenuTarget', () => {
  describe('build', () => {
    const pointer = { x: 10, y: 20 }

    it('takes every selected photo when the one clicked is among them', () => {
      const target = PhotoMenuTarget.build('b', new Set(['a', 'b']), pointer)

      expect(target).toEqual({ photoIds: ['a', 'b'], x: 10, y: 20, clickedId: 'b' })
    })

    it('takes the photo alone when it is not selected but others are', () => {
      const target = PhotoMenuTarget.build('c', new Set(['a', 'b']), pointer)

      expect(target).toEqual({ photoIds: ['c'], x: 10, y: 20, clickedId: 'c' })
    })
  })
})
