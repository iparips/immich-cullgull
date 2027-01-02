import { useState } from 'react'
import type { TagPattern } from '../../../rules'
import type { GroupName } from '../../../wire/models/grouping'

export interface GroupNameState extends GroupName {
  /** Null until the slug fits. */
  tagName: string | null
  typeTitle: (title: string) => void
  typeSlug: (slug: string) => void
}

/** The slug follows the title until the user types one. newestTakenAt gives its year and month. */
export function useGroupName(pattern: TagPattern, newestTakenAt: string): GroupNameState {
  const [title, typeTitle] = useState('')
  const [typedSlug, typeSlug] = useState<string | null>(null)
  const slug = typedSlug ?? pattern.buildSlug(title, new Date(newestTakenAt))
  const tagName = pattern.buildTagName(slug.trim())
  return { title, slug, tagName: pattern.fits(tagName) ? tagName : null, typeTitle, typeSlug }
}
