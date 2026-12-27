import { useEffect, useState } from 'react'
import type { PageApi } from '../../page-api'
import type { CullSession } from '../session/cull-session'
import { CullSessionFactory } from '../session/cull-session-factory'

/** Null while the album is still being read. */
export function useCullSession(api: PageApi, albumId: string): CullSession | null {
  const [session, setSession] = useState<CullSession | null>(null)

  useEffect(() => {
    void CullSessionFactory.open(api, albumId, setSession)
  }, [api, albumId])

  return session
}
