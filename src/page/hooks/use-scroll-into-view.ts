import { useEffect, useRef } from 'react'

/** Scrolls the element into view, as little as needed, whenever it becomes focused. */
export function useScrollIntoView(isFocused: boolean) {
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => {
    if (isFocused) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [isFocused])
  return ref
}
