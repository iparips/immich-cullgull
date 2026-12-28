import { type RefObject, useLayoutEffect, useRef } from 'react'

const stopKey = (event: KeyboardEvent) => event.stopPropagation()

/** Opens the dialog with the focus in its first text field, and keeps every key from the page behind it. */
export function useModal(): RefObject<HTMLDialogElement | null> {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    dialogRef.current?.showModal()
    // The browser would focus the first tick box, and Space would take the photos out.
    dialogRef.current?.querySelector<HTMLInputElement>('input[type="text"]')?.focus()
    // On the way down, before useShortcuts hears it. What the browser does with a key still happens.
    window.addEventListener('keydown', stopKey, { capture: true })
    return () => window.removeEventListener('keydown', stopKey, { capture: true })
  }, [])
  return dialogRef
}
