import type { CropFrame } from '../../cropping'
import type { EditRepository } from '../../immich'
import type { AssetDetails } from '../../immich/models/asset-details'
import type { CropOutcome, UndoneCrop } from '../../wire/models/crops/crop-requests'
import type { PhotoEdit } from '../../wire/models/crops/photo-edit'
import type { CropSource } from './crop-source-reader'
import type { RedrawWaiter } from './redraw-waiter'

const NOT_REDRAWN = 'but Immich has not redrawn the photo yet. Reload the page in a moment.'

/**
 * Keeps a crop as an edit of the same photo in Immich.
 *
 * Externals:
 * - Immich API: reads, writes
 */
export class PhotoEditor {
  constructor(
    private readonly editRepository: EditRepository,
    private readonly redrawWaiter: RedrawWaiter,
  ) {}

  async save(source: CropSource, frame: CropFrame): Promise<CropOutcome> {
    const { details, edits } = source
    // Immich wants the crop first.
    const turns = edits.filter(({ action }) => action !== 'crop')
    const changed = [...PhotoEditor.buildCrop(source, frame), ...turns]
    const saved = await this.replace(details, changed, 'The crop is saved')
    return { ...saved, undo: { kind: 'edit', edits } }
  }

  undo(before: AssetDetails, edits: readonly PhotoEdit[]): Promise<UndoneCrop> {
    return this.replace(before, edits, 'Crop undone')
  }

  private async replace(
    before: AssetDetails,
    edits: readonly PhotoEdit[],
    done: string,
  ): Promise<UndoneCrop> {
    const { photo, isRedrawn } = await this.redrawWaiter.run(before, () =>
      this.editRepository.replace(before.photo.id, edits),
    )
    return { photo, failure: isRedrawn ? null : `${done}, ${NOT_REDRAWN}` }
  }

  /** None for a frame that covers the whole photo. */
  private static buildCrop({ wholeSize, turn }: CropSource, frame: CropFrame): PhotoEdit[] {
    const area = frame.toArea(turn.turnSize(wholeSize))
    const parameters = turn.unturnArea(area, wholeSize)
    const isWhole = parameters.width === wholeSize.width && parameters.height === wholeSize.height
    return isWhole ? [] : [{ action: 'crop', parameters }]
  }
}
