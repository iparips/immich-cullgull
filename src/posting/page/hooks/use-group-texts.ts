import type { PostsApi } from '../../page-api'
import type { TextKey } from '../../suggestions/models/suggestion'
import { SavedTextWriter } from './saved-text-writer'
import type { ReadPostsView } from './use-posts-view'
import { type TypedTextsState, useTypedTexts } from './use-typed-texts'

export interface GroupTexts extends Omit<TypedTextsState, 'forget'> {
  /** Saves, then shows it as saved. Throws when it was not. */
  saveText: (postId: number, key: TextKey, text: string) => Promise<void>
  /** Has Mistral write, over the saved and the typed texts alike. Throws when the server refuses. */
  suggest: (postId: number, isAgain: boolean) => Promise<void>
}

/** The texts of the groups, of which this tab keeps only what is not saved. */
export function useGroupTexts(
  api: PostsApi,
  reading: Pick<ReadPostsView, 'showView' | 'updateView'>,
): GroupTexts {
  const { showView, updateView } = reading
  const { forget, ...typing } = useTypedTexts()
  const saveText = async (postId: number, key: TextKey, text: string) => {
    await sendText(api, postId, key, text)
    updateView((newest) => SavedTextWriter.write(newest, postId, key, text))
    forget(postId, key, text)
  }
  const suggest = async (postId: number, isAgain: boolean) => {
    const unsaved = typing.typed.listUnsaved(postId)
    showView(await api.suggest(postId, { isAgain, unsaved }))
    unsaved.forEach(({ key, text }) => forget(postId, key, text))
  }
  return { ...typing, saveText, suggest }
}

function sendText(api: PostsApi, postId: number, key: TextKey, text: string): Promise<void> {
  return key === null ? api.saveCaption(postId, text) : api.saveAltText(postId, key, text)
}
