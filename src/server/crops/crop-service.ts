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

export class CropService {
  constructor(
    private readonly sourceReader: CropSourceReader,
    private readonly editor: PhotoEditor,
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
    return this.editor.save(source, frame)
  }

  async undo(photoId: string, { edits }: CropUndoRequest): Promise<UndoneCrop> {
    const { details } = await this.sourceReader.read(photoId)
    return this.editor.undo(details, edits)
  }

  private static findSavedFrame({ edits, turn, wholeSize }: CropSource): CropFrame | null {
    const crop = edits.find((edit) => edit.action === 'crop')
    return crop ? CropFrame.fromArea(turn.turnArea(crop.parameters, wholeSize)) : null
  }
}
