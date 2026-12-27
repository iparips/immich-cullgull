import { useEffect } from 'react'

/** A button clicked with the mouse gives up the focus, or the next Enter would press it again. */
export function useBlurOnClick(): void {
  useEffect(() => {
    window.addEventListener('click', blurClickedButton)
    return () => window.removeEventListener('click', blurClickedButton)
  }, [])
}

/** A button pressed with a key has a detail of 0, and keeps the focus for moving on by Tab. */
function blurClickedButton({ detail, target }: MouseEvent): void {
  if (detail > 0 && target instanceof Element) target.closest('button')?.blur()
}
