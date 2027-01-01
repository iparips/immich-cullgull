import { useState } from 'react'
import { TypedTexts } from './typed-texts'

export interface TypedTextsState {
  typed: TypedTexts
  typeCaption: (postId: number, caption: string) => void
  typeAltText: (postId: number, assetId: string, altText: string) => void
}

export function useTypedTexts(): TypedTextsState {
  const [typed, setTyped] = useState(TypedTexts.buildEmpty)
  return {
    typed,
    typeCaption: (postId, caption) => setTyped((texts) => texts.withCaption(postId, caption)),
    typeAltText: (postId, assetId, altText) =>
      setTyped((texts) => texts.withAltText(postId, assetId, altText)),
  }
}
