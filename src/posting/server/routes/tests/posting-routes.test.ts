// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { PostingRoute } from '../posting-route'
import { PostingRoutes } from '../posting-routes'

describe('PostingRoutes', () => {
  describe('handle', () => {
    const answerFn = vi.fn<PostingRoute['answerFn']>()
    const routes = new PostingRoutes([
      { method: 'GET', path: /^\/api\/groups\/([^/]+)\/photos\/([^/]+)$/, answerFn },
    ])
    const url = 'http://posts.test/api/groups/trams/photos/photo-1'

    it("passes the path's captured groups to the route when method and path match", async () => {
      const answer = new Response()
      answerFn.mockResolvedValue(answer)
      const request = new Request(url)

      const response = await routes.handle(request)

      expect(answerFn).toHaveBeenCalledWith(request, ['trams', 'photo-1'])
      expect(response).toBe(answer)
    })

    it('returns null when the method differs', async () => {
      expect(await routes.handle(new Request(url, { method: 'POST' }))).toBeNull()
    })
  })
})
