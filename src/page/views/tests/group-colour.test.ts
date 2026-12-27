import { describe, expect, it } from 'vitest'
import { GroupColour } from '../group-colour'

describe('GroupColour', () => {
  it('starts the colours again after the eighth group', () => {
    expect([0, 7, 8].map((index) => GroupColour.getClassName(index))).toEqual([
      'group-colour-0',
      'group-colour-7',
      'group-colour-0',
    ])
  })
})
