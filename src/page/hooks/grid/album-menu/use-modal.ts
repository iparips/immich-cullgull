import { type RefObject, useLayoutEffect, useRef } from 'react'

const stopKey = (event: KeyboardEvent) => event.stopPropagation()

/** Opens the dialog, and keeps every key from the page behind it. */
export function useModal(): RefObject<HTMLDialogElement | null> {
  const dialogRef = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    dialogRef.current?.showModal()
    // On the way down, before useShortcuts hears it. What the browser does with a key still happens.
    window.addEventListener('keydown', stopKey, { capture: true })
    return () => window.removeEventListener('keydown', stopKey, { capture: true })
  }, [])
  return dialogRef
}
