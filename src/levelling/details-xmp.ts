import type { AssetDetails } from '../immich/models/asset-details'

const MINUTE_MS = 60_000

const NAMESPACES = {
  rdf: 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
  dc: 'http://purl.org/dc/elements/1.1/',
  digiKam: 'http://www.digikam.org/ns/1.0/',
  exif: 'http://ns.adobe.com/exif/1.0/',
  exifEX: 'http://cipa.jp/exif/1.0/',
  tiff: 'http://ns.adobe.com/tiff/1.0/',
  xmp: 'http://ns.adobe.com/xap/1.0/',
  xmpMM: 'http://ns.adobe.com/xap/1.0/mm/',
}

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
// XML allows no control character but tab and the line ends, not even escaped.
const FORBIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g

type Value = string | number | null

const escapeXml = (value: string | number) =>
  String(value)
    .replaceAll(FORBIDDEN, '')
    .replace(/[&<>"]/g, (character) => ENTITIES[character])

/** The details that Immich reads from the file, as XMP. */
export class DetailsXmp {
  /** The ID makes each file unique. */
  static build(details: AssetDetails, tags: readonly string[], instanceId: string): string {
    const namespaces = Object.entries(NAMESPACES).map(([name, uri]) => `xmlns:${name}="${uri}"`)
    return [
      '<x:xmpmeta xmlns:x="adobe:ns:meta/">',
      `<rdf:RDF ${namespaces.join(' ')}>`,
      '<rdf:Description rdf:about="">',
      ...DetailsXmp.buildSimple(details, instanceId),
      ...DetailsXmp.buildLists(details, tags),
      '</rdf:Description>',
      '</rdf:RDF>',
      '</x:xmpmeta>',
    ].join('')
  }

  private static buildSimple(details: AssetDetails, instanceId: string): string[] {
    const { exif } = details
    const properties: [string, Value][] = [
      ['exif:DateTimeOriginal', DetailsXmp.formatDate(details)],
      ['exif:GPSLatitude', exif.latitude],
      ['exif:GPSLongitude', exif.longitude],
      ['tiff:Make', exif.make],
      ['tiff:Model', exif.model],
      ['exifEX:LensModel', exif.lensModel],
      ['exif:FNumber', exif.fNumber],
      ['exif:FocalLength', exif.focalLength],
      ['exif:ExposureTime', exif.exposureTime],
      ['xmp:Rating', exif.rating],
      ['xmpMM:InstanceID', `uuid:${instanceId}`],
    ]
    return properties
      .filter(([, value]) => value !== null && value !== '')
      .map(([name, value]) => `<${name}>${escapeXml(value ?? '')}</${name}>`)
  }

  private static buildLists({ exif }: AssetDetails, tags: readonly string[]): string[] {
    const language = ' xml:lang="x-default"'
    return [
      DetailsXmp.buildList('exif:ISOSpeedRatings', 'Seq', exif.iso === null ? [] : [exif.iso]),
      DetailsXmp.buildList(
        'dc:description',
        'Alt',
        exif.description ? [exif.description] : [],
        language,
      ),
      DetailsXmp.buildList('digiKam:TagsList', 'Seq', tags),
    ]
  }

  private static buildList(
    name: string,
    kind: 'Seq' | 'Alt',
    values: readonly (string | number)[],
    attribute = '',
  ): string {
    if (values.length === 0) return ''
    const items = values.map((value) => `<rdf:li${attribute}>${escapeXml(value)}</rdf:li>`)
    return `<${name}><rdf:${kind}>${items.join('')}</rdf:${kind}></${name}>`
  }

  /** The local time, with its offset from UTC when the time zone is known. */
  private static formatDate({ localTakenAt, photo, exif }: AssetDetails): string {
    const local = new Date(localTakenAt).toISOString().replace('Z', '')
    if (exif.timeZone === null) return local
    const minutes = Math.round((Date.parse(localTakenAt) - Date.parse(photo.takenAt)) / MINUTE_MS)
    const sign = minutes < 0 ? '-' : '+'
    const [hour, minute] = [Math.trunc(Math.abs(minutes) / 60), Math.abs(minutes) % 60]
    return `${local}${sign}${DetailsXmp.pad(hour)}:${DetailsXmp.pad(minute)}`
  }

  private static pad(value: number): string {
    return String(value).padStart(2, '0')
  }
}
