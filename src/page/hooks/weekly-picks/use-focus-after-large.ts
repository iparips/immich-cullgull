import { useLayoutEffect, useRef } from 'react'

/** Gives the focus to the screenshot that was large, once the others are back around it. */
export function useFocusAfterLarge(largeId: string | null) {
  const listRef = useRef<HTMLUListElement>(null)
  const lastLargeId = useRef(largeId)

  useLayoutEffect(() => {
    const items = [...(listRef.current?.querySelectorAll('li') ?? [])]
    const last = items.find(({ dataset }) => dataset.photoId === lastLargeId.current)
    last?.scrollIntoView({ block: 'nearest' })
    last?.querySelector('button')?.focus({ preventScroll: true })
    lastLargeId.current = largeId
  }, [largeId])

  return listRef
}
