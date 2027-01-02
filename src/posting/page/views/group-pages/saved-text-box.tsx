import type { ReactNode } from 'react'
import { CharacterCount } from '../../../rules'
import type { SaveState } from '../../hooks/text-saver'
import { useSavedText } from '../../hooks/use-saved-text'
import { Quantity } from '../../quantity'

interface SavedTextBoxProps {
  id: string
  text: string
  /** In characters. */
  limit: number
  /** What follows the limit in the count. */
  unit?: string
  placeholder?: string
  isReadOnly: boolean
  /** Whether Mistral wrote it, and nobody reviewed it. */
  isSuggested: boolean
  onType: (text: string) => void
  saveFn: (text: string) => Promise<void>
}

function describeState(state: SaveState): string {
  if (state.kind === 'failed') return `Not saved. ${state.reason}`
  return state.kind === 'saved' ? 'Saved' : ''
}

/** A box that saves what is typed, and under it whether it did and the count. */
export function SavedTextBox(props: SavedTextBoxProps): ReactNode {
  const { id, text, limit, unit = '', placeholder, isReadOnly, isSuggested } = props
  const { onType, saveFn } = props
  const { save, flush, state } = useSavedText(saveFn)
  const originId = `${id}-origin`
  const count = CharacterCount.count(text)
  return (
    <>
      <textarea
        id={id}
        value={text}
        placeholder={placeholder}
        readOnly={isReadOnly}
        data-suggested={isSuggested}
        aria-describedby={isSuggested ? originId : undefined}
        onBlur={flush}
        onChange={({ target }) => {
          onType(target.value)
          save(target.value)
        }}
      />
      {isSuggested && (
        <span id={originId} className="unseen">
          Suggested by Mistral
        </span>
      )}
      <div className="under-text">
        <span role="status" data-warns={state.kind === 'failed'}>
          {describeState(state)}
        </span>
        <span data-warns={count > limit}>
          {`${Quantity.writeNumber(count)} of ${Quantity.writeNumber(limit)}${unit}`}
        </span>
      </div>
    </>
  )
}
