import type { GroupPhotoView } from '../wire/models/posts-view'

const NAMES = new Intl.ListFormat('en-AU', { type: 'conjunction' })

/** Why a group cannot be published, in the words the page shows. */
export class PostProblems {
  static readonly noPhoto = 'This group has no photo to send.'
  static readonly noCaption = 'Write a caption.'

  static describeLongCaption(excess: number): string {
    return `The caption is ${PostProblems.describeExcess(excess)}`
  }

  static describeLongAltText(fileName: string, excess: number): string {
    return `The alt text of ${fileName} is ${PostProblems.describeExcess(excess)}`
  }

  static describeOtherTags({ fileName, otherTags }: GroupPhotoView, groupTag: string): string {
    const tags = NAMES.format(otherTags)
    return `${fileName} is also tagged ${tags}. Tag it ${groupTag} alone, then press "Refresh".`
  }

  private static describeExcess(excess: number): string {
    return `${excess} ${excess === 1 ? 'character' : 'characters'} over the server's limit.`
  }
}
