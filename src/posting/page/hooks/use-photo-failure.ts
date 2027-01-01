import { useState } from 'react'
import type { PostsApi } from '../../page-api'

/** For a picture the server now gives, though the browser could not show it. */
const NO_REASON = 'The picture did not load. Reload the page.'

export interface PhotoFailure {
  failure: string | null
  /** For when a picture does not load, since a browser gives no reason. */
  reportError: () => void
}

export function usePhotoFailure(api: PostsApi, preparedKey: string): PhotoFailure {
  const [failed, setFailed] = useState<{ key: string; reason: string } | null>(null)
  const reportError = () =>
    void api
      .readPhotoFailure(preparedKey)
      .then((reason) => setFailed({ key: preparedKey, reason: reason ?? NO_REASON }))
  return { failure: failed?.key === preparedKey ? failed.reason : null, reportError }
}
