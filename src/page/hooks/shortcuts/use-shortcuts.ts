import { useLayoutEffect, useState } from 'react'
import { Shortcut } from './shortcut'

export interface ShortcutsPaneState {
  /** Every shortcut of the view, ? included. */
  shortcuts: readonly Shortcut[]
  isOpen: boolean
  toggle: () => void
}

const REPEATING_KEY = /^(Shift\+)?Arrow|^[+=-]$/

/**
 * Ignores keys typed into a field, and keys held with Cmd, Ctrl or Alt, but for Cmd+Z and Ctrl+Z,
 * which do what Z does. Adds ?, which opens the pane that lists them all.
 */
export function useShortcuts(viewShortcuts: readonly Shortcut[]): ShortcutsPaneState {
  const [isOpen, setIsOpen] = useState(false)
  const toggle = () => setIsOpen((wasOpen) => !wasOpen)
  const shortcuts = [...viewShortcuts, new Shortcut('Show or hide the shortcuts', { '?': toggle })]

  useKeyDown((event) => {
    const name = getKeyName(event)
    const action = Shortcut.findAction(shortcuts, name)
    if (action === null || isMeantForAnother(event, name)) return
    event.preventDefault()
    if (!isOpen) action()
    else if (name === '?' || name === 'Escape') toggle()
  })
  return { shortcuts, isOpen, toggle }
}

function useKeyDown(onKeyDown: (event: KeyboardEvent) => void): void {
  // In the same commit as the render, so that no key falls between a photo showing and its listener.
  useLayoutEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })
}

/** Shift is part of typing a symbol such as +, so only letters and named keys carry its prefix. */
function getKeyName({ key, shiftKey }: KeyboardEvent): string {
  const isLetter = /^[a-z]$/i.test(key)
  if (!shiftKey) return isLetter ? key.toLowerCase() : key
  if (isLetter) return `Shift+${key.toUpperCase()}`
  return key.length > 1 ? `Shift+${key}` : key
}

function isMeantForAnother(event: KeyboardEvent, name: string): boolean {
  const target = event.target instanceof HTMLElement ? event.target : document.body
  const isPressingButton =
    (name === 'Enter' || name === ' ') && target.closest('button, a') !== null
  // A held key must not act twice, above all on deleting.
  const isUnwantedRepeat = event.repeat && !REPEATING_KEY.test(name)
  const isTyping = target.closest('input:not([type="range"]), textarea, select') !== null
  return isPressingButton || isUnwantedRepeat || isTyping || hasForeignModifier(event, name)
}

/** Cmd+Z on a Mac, and Ctrl+Z on Windows, are the usual keys to undo, so they count as Z. */
function hasForeignModifier({ metaKey, ctrlKey, altKey }: KeyboardEvent, name: string): boolean {
  return altKey || ((metaKey || ctrlKey) && name !== 'z')
}
