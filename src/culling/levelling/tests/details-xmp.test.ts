import { describe, expect, it } from 'vitest'
import type { AssetDetails } from '../../immich/models/asset-details'
import { aCropDetails, aCropExif } from '../../testUtils/a-crop-details'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import { DetailsXmp } from '../details-xmp'

const TAKEN = { photo: aPhoto({ takenAt: '2026-05-01T10:00:00.000Z' }) }

const EXIF = aCropExif({
  make: 'Acme',
  model: 'One',
  lensModel: 'Wide 24mm',
  fNumber: 1.8,
  focalLength: 24,
  iso: 100,
  exposureTime: '1/250',
  latitude: -33.5,
  longitude: 151.25,
  description: 'A beach',
  rating: 4,
})
const WRITTEN = {
  'exif:DateTimeOriginal': '2026-05-01T20:00:00.123+10:00',
  'exif:GPSLatitude': '-33.5',
  'exif:GPSLongitude': '151.25',
  'tiff:Make': 'Acme',
  'tiff:Model': 'One',
  'exifEX:LensModel': 'Wide 24mm',
  'exif:FNumber': '1.8',
  'exif:FocalLength': '24',
  'exif:ExposureTime': '1/250',
  'exif:ISOSpeedRatings': '100',
  'xmp:Rating': '4',
  'dc:description': 'A beach',
  'digiKam:TagsList': 'places/coast|sunset',
  'xmpMM:InstanceID': 'uuid:id-1',
}

/** The text of every property, by its name. */
function readXmp(fields: Partial<AssetDetails>, tags: string[] = []): Record<string, string> {
  const xmp = DetailsXmp.build(aCropDetails(fields), tags, 'id-1')
  const description = new DOMParser()
    .parseFromString(xmp, 'application/xml')
    .getElementsByTagName('rdf:Description')[0]
  const properties = [...description.children].map((element) => {
    const items = [...element.getElementsByTagName('rdf:li')].map(({ textContent }) => textContent)
    return [element.tagName, items.length > 0 ? items.join('|') : element.textContent]
  })
  return Object.fromEntries(properties) as Record<string, string>
}

describe('DetailsXmp', () => {
  describe('build', () => {
    it('writes every detail under its property', () => {
      const localTakenAt = '2026-05-01T20:00:00.123Z'

      const xmp = readXmp({ ...TAKEN, localTakenAt, exif: EXIF }, ['places/coast', 'sunset'])

      expect(xmp).toEqual(WRITTEN)
    })

    it('leaves out the details that are missing, and the list of no tags', () => {
      const names = Object.keys(readXmp({ exif: aCropExif({ description: '' }) }))

      expect(names).toEqual(['exif:DateTimeOriginal', 'xmpMM:InstanceID'])
    })

    it('escapes the text for XML, without the characters that XML forbids', () => {
      const exif = aCropExif({ description: 'Fish & <chips>, "best"\u0007 ever' })

      expect(readXmp({ exif })['dc:description']).toBe('Fish & <chips>, "best" ever')
    })

    it.each([
      ['UTC-3:30', '2026-05-01T06:30:00.000-03:30'],
      [null, '2026-05-01T06:30:00.000'],
    ])('gives the local time with the offset of the time zone %s', (timeZone, date) => {
      const localTakenAt = '2026-05-01T06:30:00.000Z'

      const xmp = readXmp({ ...TAKEN, localTakenAt, exif: aCropExif({ timeZone }) })

      expect(xmp['exif:DateTimeOriginal']).toBe(date)
    })
  })
})
