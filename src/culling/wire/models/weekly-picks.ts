import type { Photo } from '../../../shared/wire/models/photo'

export interface WeeklyPick {
  name: string
  /** What it is, in a point or two. */
  points: string[]
  /** A full web address. */
  address: string | null
  /** Every screenshot of this thing. */
  photoIds: string[]
}

export interface Quote {
  text: string
  author: string | null
  /** The publication, book or site. */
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
