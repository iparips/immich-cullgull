import { type SyntheticEvent, useRef } from 'react'

/** Reads a preview once more when it fails, and again whenever asked. */
export function usePreviewReload() {
  const previewRef = useRef<HTMLImageElement>(null)
  const hasRetried = useRef(false)
  return {
    previewRef,
    reload: () => previewRef.current && readAgain(previewRef.current),
    handleError: ({ currentTarget }: SyntheticEvent<HTMLImageElement>) => {
      if (hasRetried.current) return
      hasRetried.current = true
      readAgain(currentTarget)
    },
  }
}

/** The same element, since the viewport holds on to it. Setting even the same address reads again. */
function readAgain(preview: HTMLImageElement): void {
  preview.setAttribute('src', preview.getAttribute('src') ?? '')
}
