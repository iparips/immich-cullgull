import type { Photo } from './photo'

export interface WeeklyPick {
  name: string
  /** What is worth remembering about it, a few words each. */
  points: string[]
  /** The publication or site. */
  source: string | null
  /** A full web address. */
  address: string | null
  /** Every screenshot of this thing. */
  photoIds: string[]
}

export interface Quote {
  text: string
  author: string | null
  source: string | null
  address: string | null
  photoIds: string[]
}

/** Every screenshot sent is in exactly one of the four lists. */
export interface WeeklyPicks {
  picks: WeeklyPick[]
  quotes: Quote[]
  nothingFoundIds: string[]
  unusableIds: string[]
  /** False when repeats could not be checked. */
  isMerged: boolean
}

export type SentScreenshot = Pick<Photo, 'id' | 'isEdited'>

export interface WeeklyPicksRequest {
  screenshots: SentScreenshot[]
}
