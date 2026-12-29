import { describe, expect, it } from 'vitest'
import type { PhotoEdit } from '../../wire/models/crops/photo-edit'
import { PhotoTurn } from '../photo-turn'

const aRotate = (angle: number): PhotoEdit => ({ action: 'rotate', parameters: { angle } })
const aFlip = (axis: 'horizontal' | 'vertical'): PhotoEdit => ({
  action: 'mirror',
  parameters: { axis },
})
const CROP: PhotoEdit = { action: 'crop', parameters: { x: 1, y: 2, width: 3, height: 4 } }

describe('PhotoTurn', () => {
  describe('build', () => {
    it.each<[string, PhotoEdit[], PhotoTurn]>([
      ['no turn for a crop alone', [CROP], new PhotoTurn(false, 0)],
      ['the sum of two turns', [aRotate(270), aRotate(180)], new PhotoTurn(false, 90)],
      ['a turn after a flip as it is', [aFlip('horizontal'), aRotate(90)], new PhotoTurn(true, 90)],
      ['a flip after a turn first', [aRotate(90), aFlip('horizontal')], new PhotoTurn(true, 270)],
      ['a flip up and down as half a turn', [aFlip('vertical')], new PhotoTurn(true, 180)],
      ['no flip for two', [aFlip('horizontal'), aFlip('vertical')], new PhotoTurn(false, 180)],
    ])('gives %s', (_, edits, turn) => {
      expect(PhotoTurn.build(edits)).toEqual(turn)
    })
  })

  describe('turnSize', () => {
    it.each([
      [90, { width: 200, height: 300 }],
      [180, { width: 300, height: 200 }],
    ] as const)('turned by %i degrees, gives %j', (degrees, size) => {
      expect(new PhotoTurn(false, degrees).turnSize({ width: 300, height: 200 })).toEqual(size)
    })
  })

  describe('turnArea', () => {
    const wholeSize = { width: 300, height: 200 }
    const corner = { x: 0, y: 0, width: 30, height: 20 }

    it.each([
      [false, 0, { x: 0, y: 0, width: 30, height: 20 }],
      [false, 90, { x: 180, y: 0, width: 20, height: 30 }],
      [false, 180, { x: 270, y: 180, width: 30, height: 20 }],
      [false, 270, { x: 0, y: 270, width: 20, height: 30 }],
      [true, 90, { x: 180, y: 270, width: 20, height: 30 }],
    ] as const)('moves the top left corner, flipped %s, by %i degrees', (flip, degrees, area) => {
      expect(new PhotoTurn(flip, degrees).turnArea(corner, wholeSize)).toEqual(area)
    })
  })

  describe('unturnArea', () => {
    const wholeSize = { width: 300, height: 200 }
    const area = { x: 10, y: 25, width: 70, height: 40 }
    const turns = ([0, 90, 180, 270] as const).flatMap((degrees) => [
      new PhotoTurn(false, degrees),
      new PhotoTurn(true, degrees),
    ])

    it.each(turns)('gives back the area that %j turned', (turn) => {
      expect(turn.unturnArea(turn.turnArea(area, wholeSize), wholeSize)).toEqual(area)
    })
  })
})
