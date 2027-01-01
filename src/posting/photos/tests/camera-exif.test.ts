// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aCamera } from '../../testUtils/a-found-photo'
import { CameraExif } from '../camera-exif'

const camera = {
  make: 'Any',
  model: 'Any One',
  lensModel: 'Any 35mm',
  fNumber: 2.8,
  exposureTime: '1/250',
  iso: 200,
  focalLength: 35.5,
}

describe('CameraExif', () => {
  describe('build', () => {
    it('names each detail in its group when all are known', () => {
      const exif = CameraExif.build(camera)

      expect(exif).toEqual({
        IFD0: { Make: 'Any', Model: 'Any One' },
        IFD2: {
          LensModel: 'Any 35mm',
          FNumber: '280/100',
          ExposureTime: '1/250',
          ISOSpeedRatings: '200',
          FocalLength: '3550/100',
        },
      })
    })

    it('writes an exposure that is a plain number as a fraction', () => {
      expect(CameraExif.build(aCamera({ exposureTime: '0.5' }))).toEqual({
        IFD0: {},
        IFD2: { ExposureTime: '500/1000' },
      })
    })

    it.each([
      ['an exposure in another form', { exposureTime: '1/250 s' }],
      ['an empty make', { make: '' }],
    ])('leaves out %s', (_, fields) => {
      expect(CameraExif.build(aCamera({ model: 'Any One', ...fields }))).toEqual({
        IFD0: { Model: 'Any One' },
        IFD2: {},
      })
    })

    it('returns null when nothing is known', () => {
      expect(CameraExif.build(aCamera())).toBeNull()
    })
  })
})
