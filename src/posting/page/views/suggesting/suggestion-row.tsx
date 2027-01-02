import type { ReactNode } from 'react'
import type { GroupView } from '../../../wire/models/posts-view'
import type { SuggestionView } from '../../../wire/models/suggestion-view'
import { useSuggesting } from '../../hooks/suggesting/use-suggesting'
import type { Posts } from '../../hooks/use-posts'
import { MistralLine } from '../../mistral-line'

interface SuggestionRowProps {
  posts: Posts
  group: GroupView
  hasKey: boolean
  isQueued: boolean
  /** While the group is locked, reordered or empty. */
  isDisabled: boolean
}

/** How far Mistral is with a group's text, with what asks it and what takes it back. */
export function SuggestionRow({ posts, group, ...rest }: SuggestionRowProps): ReactNode {
  const { hasKey, isQueued, isDisabled } = rest
  const { suggestion } = group
  const { isSending, refusal, suggest, undo } = useSuggesting(posts, group)
  const isWriting = suggestion?.state === 'writing'
  const isOff = isDisabled || isSending || isWriting
  return (
    <div className="suggestion">
      {refusal !== null && <p role="alert">{refusal}</p>}
      <SuggestionLine {...{ suggestion, hasKey }} />
      {suggestion?.canUndo && !isWriting && (
        <button disabled={isOff} onClick={undo}>
          Undo suggestion
        </button>
      )}
      <QueueNote isShown={isQueued && hasKey} />
      <button disabled={isOff || !hasKey} onClick={suggest}>
        {nameButton(suggestion)}
      </button>
    </div>
  )
}

function SuggestionLine(props: { suggestion: SuggestionView | null; hasKey: boolean }): ReactNode {
  const { suggestion, hasKey } = props
  return (
    <span role="status" data-warns={hasKey && suggestion?.state === 'failed'}>
      {hasKey ? MistralLine.describe(suggestion) : MistralLine.noKey}
    </span>
  )
}

function QueueNote({ isShown }: { isShown: boolean }): ReactNode {
  return isShown && <span>This takes it out of the Queue.</span>
}

function nameButton(suggestion: SuggestionView | null): string {
  if (suggestion?.state === 'failed') return 'Try again'
  return suggestion?.hasWritten ? 'Suggest another' : 'Suggest with Mistral'
}
