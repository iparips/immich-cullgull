import { useSyncExternalStore } from 'react'

export type PageAddress =
  | { page: 'groups' }
  | { page: 'ungrouped' }
  | { page: 'group'; postId: number }
  /** Null for the newest post. */
  | { page: 'history'; postId: number | null }
  | { page: 'settings' }

const GROUP_HASH = /^#\/groups\/(\d+)$/
const HISTORY_HASH = /^#\/history\/(\d+)$/
const PAGES: Readonly<Record<string, PageAddress>> = {
  '#/ungrouped': { page: 'ungrouped' },
  '#/history': { page: 'history', postId: null },
  '#/settings': { page: 'settings' },
}

const readHash = () => window.location.hash

function followHash(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Which page the address names. Groups, for any it does not know. */
export function useAddress(): PageAddress {
  const hash = useSyncExternalStore(followHash, readHash)
  return PAGES[hash] ?? readPost(hash) ?? { page: 'groups' }
}

function readPost(hash: string): PageAddress | null {
  const group = GROUP_HASH.exec(hash)
  if (group) return { page: 'group', postId: Number(group[1]) }
  const published = HISTORY_HASH.exec(hash)
  return published && { page: 'history', postId: Number(published[1]) }
}
