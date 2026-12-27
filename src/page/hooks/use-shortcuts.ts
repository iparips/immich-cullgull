import { useLayoutEffect } from 'react'

/** Keyed by the key's name, such as 'p' or 'Shift+D'. */
export type Shortcuts = Record<string, () => void>

const REPEATING_KEY = /^(Shift\+)?Arrow|^[+=-]$/

/** Ignores keys typed into a field, and keys held with Cmd, Ctrl or Alt. */
export function useShortcuts(shortcuts: Shortcuts): void {
  // In the same commit as the render, so that no key falls between a photo showing and its listener.
  useLayoutEffect(() => {
    const runShortcut = (event: KeyboardEvent) => {
      const name = getKeyName(event)
      if (!Object.hasOwn(shortcuts, name) || isMeantForAnother(event, name)) return
      event.preventDefault()
      shortcuts[name]()
    }
    window.addEventListener('keydown', runShortcut)
    return () => window.removeEventListener('keydown', runShortcut)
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
  const isTyping = target.closest('input, textarea, select') !== null
  const hasModifier = event.metaKey || event.ctrlKey || event.altKey
  return isPressingButton || isUnwantedRepeat || isTyping || hasModifier
}
