import type { LookUnsure } from './look-unsure'
import type { PostAbsent } from './post-absent'
import type { PostFound } from './post-found'

/** Only an absent post may be published again. */
export type LookOutcome = PostFound | PostAbsent | LookUnsure
