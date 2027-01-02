import type { Post } from '../../groups/models/post'
import type { PostPhoto } from '../../groups/models/post-photo'
import type { ServerLimits } from '../../pixelfed/models/server-limits'
import type { Suggestion, TextKey, TextState } from '../../suggestions/models/suggestion'
import type { SuggestionRun } from '../../suggestions/models/suggestion-run'

/** A post as it stands, and which of its texts may be written. Read anew before each decision. */
export class DraftPlan {
  constructor(
    readonly post: Post,
    readonly sentPhotos: readonly PostPhoto[],
    readonly limits: ServerLimits,
    /** Null for a new post with no text typed. */
    readonly suggestion: Suggestion | null,
  ) {}

  /** The post's own title, or the last part of its tag. */
  getTitle(): string {
    const { title, tagName } = this.post
    return title ?? tagName.slice(tagName.lastIndexOf('/') + 1)
  }

  /** Never opened, and nothing asked. */
  isNew(): boolean {
    return this.suggestion?.isNew ?? true
  }

  /** Whether Mistral was ever asked about it. */
  isDrafted(): boolean {
    return (
      this.suggestion !== null && (this.suggestion.hasWritten || this.suggestion.state !== 'idle')
    )
  }

  isWriting(): boolean {
    return this.suggestion?.state === 'writing'
  }

  /** Failed, with a text of a sent photo or the caption still awaited. */
  hasFailed(): boolean {
    return (
      this.suggestion?.state === 'failed' &&
      this.listKeys().some((key) => this.findText(key)?.isAwaited)
    )
  }

  /** Whether that run is the post's last, and not over. */
  isWrittenBy({ runId }: SuggestionRun): boolean {
    return this.isWriting() && this.suggestion?.runId === runId
  }

  /** Whether that text is still to be written, by that run. */
  isAwaiting(run: SuggestionRun, key: TextKey): boolean {
    return (
      this.isWrittenBy(run) &&
      this.listKeys().includes(key) &&
      this.findText(key)?.isAwaited === true
    )
  }

  findAwaitedPhoto(run: SuggestionRun): PostPhoto | null {
    return this.sentPhotos.find(({ found }) => this.isAwaiting(run, found.assetId)) ?? null
  }

  /** The caption and every photo that will be sent. */
  listKeys(): TextKey[] {
    return [null, ...this.listPhotoIds()]
  }

  /** Those nobody wrote or emptied. */
  listUntouched(): TextKey[] {
    return this.listKeys().filter(
      (key) => (this.findText(key)?.origin ?? 'untouched') === 'untouched',
    )
  }

  /** The photos that the group has not seen. */
  listUnseen(): TextKey[] {
    return this.listPhotoIds().filter((key) => this.findText(key) === undefined)
  }

  /** What "Suggest another" writes: the caption, and each alt text the user did not type. */
  listReplaceable(): TextKey[] {
    return this.listKeys().filter((key) => key === null || this.findText(key)?.origin !== 'typed')
  }

  /** What Mistral wrote last, whatever became of it. */
  findLastSuggestion(key: TextKey): string | null {
    return this.findText(key)?.lastSuggestion ?? null
  }

  private listPhotoIds(): string[] {
    return this.sentPhotos.map(({ found }) => found.assetId)
  }

  private findText(key: TextKey): TextState | undefined {
    return this.suggestion?.texts.find((text) => text.key === key)
  }
}
