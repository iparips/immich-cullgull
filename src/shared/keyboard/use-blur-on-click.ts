import { useEffect } from 'react'

/** A button clicked with the mouse gives up the focus, or the next Enter would press it again. */
export function useBlurOnClick(): void {
  useEffect(() => {
    // On the way down, since a button may keep its clicks from reaching the window.
    window.addEventListener('click', blurClickedButton, { capture: true })
    return () => window.removeEventListener('click', blurClickedButton, { capture: true })
  }, [])
}

/** A button pressed with a key has a detail of 0, and keeps the focus for moving on by Tab. */
function blurClickedButton({ detail, target }: MouseEvent): void {
  if (detail > 0 && target instanceof Element) target.closest('button')?.blur()
}
