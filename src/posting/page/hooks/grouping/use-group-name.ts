import { useState } from 'react'
import type { TagPattern } from '../../../rules'
import type { GroupName } from '../../../wire/models/grouping'

export interface GroupNameState extends GroupName {
  /** Null until the slug fits. */
  tagName: string | null
  typeTitle: (title: string) => void
  typeSlug: (slug: string) => void
}

/**
 * The slug follows the title, and avoids takenTagNames, until the user types one. newestTakenAt gives
 * its year and month.
 */
export function useGroupName(
  pattern: TagPattern,
  newestTakenAt: string,
  takenTagNames: readonly string[],
): GroupNameState {
  const [title, setTitle] = useState('')
  const [typedSlug, typeSlug] = useState<string | null>(null)
  const slug = typedSlug ?? pattern.buildUntakenSlug(title, new Date(newestTakenAt), takenTagNames)
  const typeTitle = (typed: string) => {
    setTitle(typed)
    // An emptied slug follows the title again.
    if (typedSlug?.trim() === '') typeSlug(null)
  }
  const tagName = pattern.buildTagName(slug.trim())
  return { title, slug, tagName: pattern.fits(tagName) ? tagName : null, typeTitle, typeSlug }
}
