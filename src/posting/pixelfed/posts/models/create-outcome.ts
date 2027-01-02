import type { AnswerLost } from './answer-lost'
import type { PostCreated } from './post-created'
import type { PostRefused } from './post-refused'

/** Only a refusal makes it certain that there is no post. */
export type CreateOutcome = PostCreated | PostRefused | AnswerLost
