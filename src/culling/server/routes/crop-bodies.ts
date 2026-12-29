import type { NamedAlbum } from '../../../shared/wire/models/album-summary'
import type {
  CropRequest,
  CropUndoRequest,
  ReplacedOriginal,
} from '../../wire/models/crops/crop-requests'
import type { CropFrameValues, PixelArea } from '../../wire/models/crops/crop-start'
import type { PhotoEdit } from '../../wire/models/crops/photo-edit'
import { BadRequest } from '../../../shared/server'
import { RequestIds } from './request-ids'
import { RequestMarks } from './request-marks'

const MOST_TILT = 45

type Body<T extends string> = Partial<Record<T, unknown>>

/** Checks what the page sends about a crop. */
export class CropBodies {
  static checkRequest({ frame, mark }: Body<keyof CropRequest>): CropRequest {
    return { frame: CropBodies.checkFrame(frame), mark: RequestMarks.check(mark) }
  }

  static checkUndo({
    kind,
    edits,
    original,
  }: Body<'kind' | 'edits' | 'original'>): CropUndoRequest {
    if (kind === 'replacement') return { kind, original: CropBodies.checkOriginal(original) }
    if (kind === 'edit' && Array.isArray(edits)) {
      return { kind, edits: edits.map((edit) => CropBodies.checkEdit(edit)) }
    }
    throw new BadRequest('The crop to undo in the request is not valid.')
  }

  private static checkOriginal(given: unknown): ReplacedOriginal {
    const { photoId, albums, isFavourite, mark } = CropBodies.readFields(given)
    if (!Array.isArray(albums) || typeof isFavourite !== 'boolean') {
      throw new BadRequest('The original in the request is not valid.')
    }
    return {
      photoId: RequestIds.check(photoId),
      albums: albums.map((album) => CropBodies.checkAlbum(album)),
      isFavourite,
      mark: RequestMarks.check(mark),
    }
  }

  private static checkAlbum(given: unknown): NamedAlbum {
    const { id, name } = CropBodies.readFields(given)
    return { id: RequestIds.check(id), name: String(name) }
  }

  private static checkFrame(given: unknown): CropFrameValues {
    const frame = CropBodies.readFields(given)
    const [centreX, centreY, width, height, tilt] = CropBodies.checkNumbers(
      [frame.centreX, frame.centreY, frame.width, frame.height, frame.tilt],
      'frame',
    )
    if (width > 0 && height > 0 && Math.abs(tilt) <= MOST_TILT) {
      return { centreX, centreY, width, height, tilt }
    }
    throw new BadRequest('The frame in the request is not valid.')
  }

  /** Passes on only the fields that such an edit has. */
  private static checkEdit(given: unknown): PhotoEdit {
    const { action, parameters: givenParameters } = CropBodies.readFields(given)
    const parameters = CropBodies.readFields(givenParameters)
    if (action === 'crop') return { action, parameters: CropBodies.checkArea(parameters) }
    if (action === 'rotate') {
      const [angle] = CropBodies.checkNumbers([parameters.angle], 'edit')
      return { action, parameters: { angle } }
    }
    const { axis } = parameters
    if (action === 'mirror' && (axis === 'horizontal' || axis === 'vertical')) {
      return { action, parameters: { axis } }
    }
    throw new BadRequest('An edit in the request is not valid.')
  }

  private static checkArea(area: Body<keyof PixelArea>): PixelArea {
    const lengths = [area.x, area.y, area.width, area.height]
    const [x, y, width, height] = CropBodies.checkNumbers(lengths, 'edit')
    return { x, y, width, height }
  }

  private static checkNumbers(values: readonly unknown[], name: string): number[] {
    if (values.every((value) => Number.isFinite(value))) return values as number[]
    throw new BadRequest(`A number of the ${name} in the request is not valid.`)
  }

  private static readFields(given: unknown): Record<string, unknown> {
    return (given ?? {}) as Record<string, unknown>
  }
}
