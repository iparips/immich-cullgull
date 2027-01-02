import type { CropFrameValues } from '../../../wire/models/crops/crop-start'
import type { ReplacedOriginal } from '../../../wire/models/crops/crop-requests'
import { CropStep } from './crop-step'

const KEY = 'immich-keepers.crops'
const MOST_CROPS = 500

interface StoredCrop {
  photoId: string
  original: ReplacedOriginal
  frame: CropFrameValues
}

const FRAME_KEYS = ['centreX', 'centreY', 'width', 'height', 'tilt'] as const

/**
 * Keeps the latest crops that made new photos, in this browser's localStorage. Where the browser
 * refuses, they are forgotten once the page is closed.
 *
 * Externals:
 * - Browser localStorage: reads, writes
 */
export class CropRepository {
  /** By the ID of the photo made. Empty when nothing usable is stored. */
  read(): ReadonlyMap<string, CropStep> {
    return new Map(
      this.readStored().map(({ photoId, original, frame }) => [
        photoId,
        new CropStep(photoId, { kind: 'replacement', original }, frame),
      ]),
    )
  }

  add({ photoId, request, frame }: CropStep): void {
    if (request.kind === 'edit') return
    this.write([...this.readWithout(photoId), { photoId, original: request.original, frame }])
  }

  remove(photoId: string): void {
    this.write(this.readWithout(photoId))
  }

  /** Read anew for every change, since another tab may have added some. */
  private readWithout(photoId: string): StoredCrop[] {
    return this.readStored().filter((crop) => crop.photoId !== photoId)
  }

  private readStored(): StoredCrop[] {
    try {
      const stored: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]')
      return Array.isArray(stored) ? stored.filter(CropRepository.isStoredCrop) : []
    } catch {
      return []
    }
  }

  private write(crops: readonly StoredCrop[]): void {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(crops.slice(-MOST_CROPS)))
    } catch {
      // The crop itself is saved in Immich, so there is nothing to warn of.
    }
  }

  private static isStoredCrop(value: unknown): value is StoredCrop {
    const { photoId, original, frame } = (value ?? {}) as Partial<StoredCrop>
    const hasOriginal = typeof original?.photoId === 'string' && Array.isArray(original.albums)
    const hasFrame = FRAME_KEYS.every((key) => typeof frame?.[key] === 'number')
    return typeof photoId === 'string' && hasOriginal && hasFrame
  }
}
