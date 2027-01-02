import type { ReactNode } from 'react'
import { PostingTimesForm, type PostingTimesFormProps } from './posting-times-form'
import { SuggestionTick, type SuggestionTickProps } from './suggestion-tick'

/** What the user chooses once, for every group. */
export function SettingsPage({
  posts,
  mistral,
  ...schedule
}: SuggestionTickProps & PostingTimesFormProps): ReactNode {
  return (
    <>
      <h2>Settings</h2>
      <PostingTimesForm {...schedule} />
      <SuggestionTick posts={posts} mistral={mistral} />
    </>
  )
}
