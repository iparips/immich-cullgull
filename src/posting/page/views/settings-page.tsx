import type { ReactNode } from 'react'
import type { MistralView } from '../../wire/models/mistral-view'
import { useSending } from '../hooks/sending/use-sending'
import type { Posts } from '../hooks/use-posts'
import { MistralLine } from '../mistral-line'

const COST = "Sends each new group's photos and descriptions to Mistral, which charges."

interface SettingsPageProps {
  posts: Posts
  mistral: MistralView
}

/** What the user chooses once, for every group. */
export function SettingsPage({ posts, mistral }: SettingsPageProps): ReactNode {
  const { hasKey, isOn } = mistral
  const { isSending, refusal, run } = useSending()
  // Shows the choice while it is saved, and goes back when it was not.
  const isTicked = isSending ? !isOn : isOn
  return (
    <>
      <h2>Settings</h2>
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
    </>
  )
}
