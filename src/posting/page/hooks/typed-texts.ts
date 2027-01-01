import type { GroupPhotoView, GroupView, PostsView } from '../../wire/models/posts-view'

const keyPhoto = (postId: number, assetId: string) => `${postId}/${assetId}`

/** What this tab typed since it was loaded, by post and photo. */
export class TypedTexts {
  private constructor(
    private readonly captions: ReadonlyMap<number, string>,
    private readonly altTexts: ReadonlyMap<string, string>,
  ) {}

  static buildEmpty(): TypedTexts {
    return new TypedTexts(new Map(), new Map())
  }

  withCaption(postId: number, caption: string): TypedTexts {
    return new TypedTexts(new Map([...this.captions, [postId, caption]]), this.altTexts)
  }

  withAltText(postId: number, assetId: string, altText: string): TypedTexts {
    const altTexts = new Map([...this.altTexts, [keyPhoto(postId, assetId), altText]])
    return new TypedTexts(this.captions, altTexts)
  }

  /** The view with the typed texts in place of the server's. */
  layOver(view: PostsView): PostsView {
    return { ...view, groups: view.groups.map((group) => this.layOverGroup(group)) }
  }

  private layOverGroup(group: GroupView): GroupView {
    const { postId, caption, photos } = group
    return {
      ...group,
      caption: this.captions.get(postId) ?? caption,
      photos: photos.map((photo) => this.layOverPhoto(postId, photo)),
    }
  }

  private layOverPhoto(postId: number, photo: GroupPhotoView): GroupPhotoView {
    const typed = this.altTexts.get(keyPhoto(postId, photo.assetId))
    return typed === undefined ? photo : { ...photo, altText: typed }
  }
}
