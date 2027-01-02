import type { ReactNode } from 'react'
import type { MistralView } from '../../../wire/models/mistral-view'
import { useSending } from '../../hooks/sending/use-sending'
import type { Posts } from '../../hooks/use-posts'
import { MistralLine } from '../../mistral-line'

const COST = "Sends each new group's photos and descriptions to Mistral, which charges."

export interface SuggestionTickProps {
  posts: Posts
  mistral: MistralView
}

/** Whether Mistral writes for new groups without being asked. Saved at once. */
export function SuggestionTick({ posts, mistral }: SuggestionTickProps): ReactNode {
  const { hasKey, isOn } = mistral
  const { isSending, refusal, run } = useSending()
  // Shows the choice while it is saved, and goes back when it was not.
  const isTicked = isSending ? !isOn : isOn
  return (
    <div className="setting">
      <label>
        <input
          type="checkbox"
          checked={hasKey && isTicked}
          disabled={!hasKey || isSending}
          onChange={() => run(posts.saveSuggests(!isOn))}
        />
        Suggest text for new groups with Mistral
      </label>
      <p className="quiet">{hasKey ? COST : MistralLine.noKey}</p>
      {refusal !== null && <p role="alert">{refusal}</p>}
    </div>
  )
}
