import { describe, expect, it } from 'vitest'
import { DecodedPhoto } from '../decoded-photo'
import { aCanvas } from './fakes'

describe('DecodedPhoto', () => {
  it('sets both canvases to zero size on release', () => {
    const [full, half] = [aCanvas(400, 300), aCanvas(200, 150)]

    new DecodedPhoto(full, half).release()

    expect([full.width, full.height, half.width, half.height]).toEqual([0, 0, 0, 0])
  })
})
