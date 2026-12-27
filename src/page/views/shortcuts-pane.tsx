import { Fragment } from 'react'
import { KeyNames } from '../hooks/shortcuts/key-names'
import type { ShortcutsPaneState } from '../hooks/shortcuts/use-shortcuts'

/** A modal keeps the buttons behind it out of reach. */
const openAsModal = (dialog: HTMLDialogElement | null) => dialog?.showModal()

/** Lists what each key does in the view it is over. Draws nothing while closed. */
export function ShortcutsPane(pane: ShortcutsPaneState) {
  if (!pane.isOpen) return null
  return (
    <dialog ref={openAsModal} onClose={pane.toggle} aria-label="Shortcuts">
      <div className="pane-title">
        <h2>Shortcuts</h2>
        <button onClick={pane.toggle}>Close (?)</button>
      </div>
      <dl className="shortcuts">
        {pane.shortcuts.map((shortcut) => (
          <Fragment key={shortcut.label}>
            <dt>{KeyNames.describe(shortcut)}</dt>
            <dd>{shortcut.label}</dd>
          </Fragment>
        ))}
      </dl>
    </dialog>
  )
}
