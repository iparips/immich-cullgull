import type { TextKey } from '../../suggestions/models/suggestion'
import type { PostsView } from '../../wire/models/posts-view'
import type { UnsavedText } from '../../wire/models/suggestion-request'
import { SavedTextWriter } from './saved-text-writer'

interface TypedText extends UnsavedText {
  postId: number
}

/** What this tab typed and has not saved, by post and photo. */
export class TypedTexts {
  private constructor(private readonly texts: readonly TypedText[]) {}

  static buildEmpty(): TypedTexts {
    return new TypedTexts([])
  }

  withCaption(postId: number, caption: string): TypedTexts {
    return this.withText({ postId, key: null, text: caption })
  }

  withAltText(postId: number, assetId: string, altText: string): TypedTexts {
    return this.withText({ postId, key: assetId, text: altText })
  }

  /** Drops the typed text when it still equals the one saved. */
  forget(postId: number, key: TextKey, saved: string): TypedTexts {
    const isSaved = (typed: TypedText) =>
      typed.postId === postId && typed.key === key && typed.text === saved
    return new TypedTexts(this.texts.filter((typed) => !isSaved(typed)))
  }

  /** What is typed for that post and not saved. */
  listUnsaved(postId: number): UnsavedText[] {
    return this.texts
      .filter((typed) => typed.postId === postId)
      .map(({ key, text }) => ({ key, text }))
  }

  /** The view with the typed texts in place of the server's. */
  layOver(view: PostsView): PostsView {
    return this.texts.reduce(
      (shown, { postId, key, text }) => SavedTextWriter.write(shown, postId, key, text),
      view,
    )
  }

  private withText(added: TypedText): TypedTexts {
    const others = this.texts.filter(
      ({ postId, key }) => postId !== added.postId || key !== added.key,
    )
    return new TypedTexts([...others, added])
  }
}
