import type { ServerLimits } from '../pixelfed/models/server-limits'
import type { GroupPhotoView, GroupView } from '../wire/models/posts-view'
import { CharacterCount } from './character-count'
import { PostProblems } from './post-problems'

/** Pixelfed runs on PHP, which takes any < that no white space follows as the start of a tag. */
const START_OF_TAG = /<\S/

/** The rules for what may be published. */
export class PostChecker {
  constructor(private readonly limits: ServerLimits) {}

  /** Messages for the user. Empty when the group may go. */
  findProblems(group: GroupView): string[] {
    return [
      ...(group.photos.length === 0 ? [PostProblems.noPhoto] : []),
      ...this.checkCaption(group.caption),
      ...this.listSentPhotos(group).flatMap((photo) => this.checkAltText(photo)),
      ...group.photos
        .filter(({ otherTags }) => otherTags.length > 0)
        .map((photo) => PostProblems.describeOtherTags(photo, group.tagName)),
    ]
  }

  /** The first photos in order, as many as the server takes. */
  listSentPhotos<P>({ photos }: { readonly photos: readonly P[] }): readonly P[] {
    return photos.slice(0, this.limits.maxPhotos)
  }

  /** Whether Pixelfed would strip part of the caption as an HTML tag. */
  static looksLikeHtml(caption: string): boolean {
    return START_OF_TAG.test(caption)
  }

  private checkCaption(caption: string): string[] {
    if (caption.trim() === '') return [PostProblems.noCaption]
    const excess = CharacterCount.count(caption) - this.limits.maxCharacters
    return excess > 0 ? [PostProblems.describeLongCaption(excess)] : []
  }

  private checkAltText({ fileName, altText }: GroupPhotoView): string[] {
    const excess = CharacterCount.count(altText) - this.limits.maxAltCharacters
    return excess > 0 ? [PostProblems.describeLongAltText(fileName, excess)] : []
  }
}
