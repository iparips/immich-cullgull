import { createHash } from 'node:crypto'
import type { FoundPhoto } from '../immich/models/found-photo'

/** Rises when the preparing changes, so that every file is made again. */
const RECIPE_VERSION = 1

export class PhotoRecipe {
  /** 64 hexadecimal characters, which name the content of the prepared file. */
  static buildKey({ assetId, pictureVersion, camera }: FoundPhoto, maxBytes: number): string {
    const { make, model, lensModel, fNumber, exposureTime, iso, focalLength } = camera
    const details = [make, model, lensModel, fNumber, exposureTime, iso, focalLength]
    const ingredients = [RECIPE_VERSION, assetId, pictureVersion, details, maxBytes]
    return createHash('sha256').update(JSON.stringify(ingredients)).digest('hex')
  }
}
