import type { AlbumWriter } from '../../immich'
import { ImmichError } from '../../../shared/immich'
import type { AlbumChangeOutcome } from '../../wire/models/album-adds/album-change-outcome'
import { PhotoAnswers } from './photo-answers'

/**
 * Takes photos out of an album, and puts them back without making it the last album added to.
 *
 * Externals:
 * - Immich API: writes
 */
export class AlbumRemover {
  constructor(private readonly albumWriter: AlbumWriter) {}

  async remove(albumId: string, photoIds: string[]): Promise<AlbumChangeOutcome> {
    return this.albumWriter.removePhotos(albumId, photoIds).then(
      (answers) => AlbumRemover.buildOutcome(albumId, new PhotoAnswers(answers, 'not_found')),
      (error: unknown) => AlbumRemover.buildRefusal(albumId, error),
    )
  }

  async putBack(albumId: string, photoIds: string[]): Promise<AlbumChangeOutcome> {
    return this.albumWriter.addPhotos(albumId, photoIds).then(
      (answers) => AlbumRemover.buildOutcome(albumId, new PhotoAnswers(answers, 'duplicate')),
      (error: unknown) => AlbumRemover.buildRefusal(albumId, error),
    )
  }

  private static buildOutcome(albumId: string, answers: PhotoAnswers): AlbumChangeOutcome {
    return {
      albumId,
      changedIds: answers.getChangedIds(),
      unchangedIds: answers.getUnchangedIds(),
      refusals: answers.countRefusals(),
      failure: null,
    }
  }

  /** Throws the error on when it is not a refusal. A null status means Immich did not answer. */
  private static buildRefusal(albumId: string, error: unknown): AlbumChangeOutcome {
    if (!(error instanceof ImmichError) || error.status === null) throw error
    return { albumId, changedIds: [], unchangedIds: [], refusals: [], failure: error.message }
  }
}
