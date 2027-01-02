import { useEffect } from 'react'
import type { PostsView } from '../../../wire/models/posts-view'
import type { PageAddress } from '../use-address'

/** Turns the address of a group in the history into that of its post there. */
export function useMoveToHistory(address: PageAddress, view: PostsView | null): void {
  const postId = address.page === 'group' ? address.postId : null
  const isPublished = view?.history.some((post) => post.postId === postId) ?? false
  useEffect(() => {
    if (!isPublished) return
    window.history.replaceState(null, '', `#/history/${postId}`)
    // The browser fires none of its own for this, and the page follows it.
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }, [isPublished, postId])
}
