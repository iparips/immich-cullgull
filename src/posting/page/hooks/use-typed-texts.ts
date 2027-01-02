import { useState } from 'react'
import type { TextKey } from '../../suggestions/models/suggestion'
import { TypedTexts } from './typed-texts'

export interface TypedTextsState {
  typed: TypedTexts
  typeCaption: (postId: number, caption: string) => void
  typeAltText: (postId: number, assetId: string, altText: string) => void
  /** Drops the typed text when it still equals the one saved. */
  forget: (postId: number, key: TextKey, saved: string) => void
}

export function useTypedTexts(): TypedTextsState {
  const [typed, setTyped] = useState(TypedTexts.buildEmpty)
  return {
    typed,
    typeCaption: (postId, caption) => setTyped((texts) => texts.withCaption(postId, caption)),
    typeAltText: (postId, assetId, altText) =>
      setTyped((texts) => texts.withAltText(postId, assetId, altText)),
    forget: (postId, key, saved) => setTyped((texts) => texts.forget(postId, key, saved)),
  }
}
