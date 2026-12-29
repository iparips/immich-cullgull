import { vi } from 'vitest'
import { JsonClient } from '../../shared/page-client'
import { PostsApi } from '../page-api'
import type { ConnectionView } from '../wire/models/connection-view'

/** An API whose every method is a mock, reading the view given. */
export function aPostsApi(view: Partial<ConnectionView> = {}) {
  const api = new PostsApi(new JsonClient(vi.fn()))
  return {
    api,
    readConnection: vi
      .spyOn(api, 'readConnection')
      .mockResolvedValue({ account: null, signInFailure: null, ...view }),
    startSignIn: vi.spyOn(api, 'startSignIn').mockResolvedValue(),
  }
}
