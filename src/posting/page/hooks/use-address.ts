import { useSyncExternalStore } from 'react'

export type PageAddress = { page: 'groups' } | { page: 'group'; postId: number }

const GROUP_HASH = /^#\/groups\/(\d+)$/

const readHash = () => window.location.hash

function followHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Which page the address names. Groups, for any it does not know. */
export function useAddress(): PageAddress {
  const match = GROUP_HASH.exec(useSyncExternalStore(followHash, readHash))
  return match ? { page: 'group', postId: Number(match[1]) } : { page: 'groups' }
}
