// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import type { PostingRoute } from '../posting-route'
import { PostingRouter } from '../posting-router'

describe('PostingRouter', () => {
  describe('handle', () => {
    const answerFn = vi.fn<PostingRoute['answerFn']>()
    const router = new PostingRouter([
      { method: 'GET', path: /^\/api\/groups\/([^/]+)\/photos\/([^/]+)$/, answerFn },
    ])
    const url = 'http://posts.test/api/groups/trams/photos/photo-1'

    it("passes the path's captured groups to the route when method and path match", async () => {
      const answer = new Response()
      answerFn.mockResolvedValue(answer)
      const request = new Request(url)

      const response = await router.handle(request)

      expect(answerFn).toHaveBeenCalledWith(request, ['trams', 'photo-1'])
      expect(response).toBe(answer)
    })

    it('returns null when the method differs', async () => {
      expect(await router.handle(new Request(url, { method: 'POST' }))).toBeNull()
    })
  })
})
