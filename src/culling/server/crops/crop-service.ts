import { CropFrame } from '../../cropping'
import type {
  CropOutcome,
  CropRequest,
  CropUndoRequest,
  UndoneCrop,
} from '../../wire/models/crops/crop-requests'
import type { CropStart } from '../../wire/models/crops/crop-start'
import type { CropSource, CropSourceReader } from './crop-source-reader'
import type { PhotoEditor } from './photo-editor'
import type { PhotoReplacer } from './replacing/photo-replacer'

/**
 * Starts, saves and undoes a crop, as an edit of the photo where Immich can make it, or else as a
 * new photo.
 *
 * Externals:
 * - Immich API: reads, writes
 * - State folder: reads, writes
 */
export class CropService {
  constructor(
    private readonly sourceReader: CropSourceReader,
    private readonly editor: PhotoEditor,
    private readonly replacer: PhotoReplacer,
  ) {}

  async readStart(photoId: string): Promise<CropStart> {
    const source = await this.sourceReader.read(photoId)
    const { details, wholeSize, turn } = source
    return {
      size: turn.turnSize(wholeSize),
      turn: { isMirrored: turn.isMirrored, degrees: turn.degrees },
      savedFrame: CropService.findSavedFrame(source),
      isLivePhoto: details.isLivePhoto,
    }
  }

  async save(photoId: string, request: CropRequest): Promise<CropOutcome> {
    const source = await this.sourceReader.read(photoId)
    const frame = CropFrame.from(request.frame).fitInside(source.turn.turnSize(source.wholeSize))
    // Immich turns by quarters alone, and refuses to edit a live photo.
    const isEdit = frame.tilt === 0 && !source.details.isLivePhoto
    return isEdit
      ? this.editor.save(source, frame)
      : this.replacer.save(source, frame, request.mark)
  }

  async undo(photoId: string, request: CropUndoRequest): Promise<UndoneCrop> {
    if (request.kind === 'replacement') return this.replacer.undo(photoId, request.original)
    const { details } = await this.sourceReader.read(photoId)
    return this.editor.undo(details, request.edits)
  }

  private static findSavedFrame({ edits, turn, wholeSize }: CropSource): CropFrame | null {
    const crop = edits.find((edit) => edit.action === 'crop')
    return crop ? CropFrame.fromArea(turn.turnArea(crop.parameters, wholeSize)) : null
  }
}
