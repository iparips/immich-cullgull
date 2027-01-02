// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../shared/server'
import { PostingRefusal } from '../../../models/posting-refusal'
import { aPostsView } from '../../../testUtils/a-posts-view'
import { aSuggestion, aTextState } from '../../../testUtils/a-suggestion'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { PostingRouter } from '../posting-router'
import { SuggestionController } from '../suggesting/suggestion-controller'

describe('SuggestionController', () => {
  const view = aPostsView({ readAt: '2027-01-01T10:00:00.000Z' })
  let fake: ReturnType<typeof aFakePostServices>
  const send = async (method: string, path: string, body?: string) => {
    const router = new PostingRouter(new SuggestionController(fake.services).routes)
    const init = { method, body }
    return (await router.handle(new Request(`http://posts.test${path}`, init))) as Response
  }
  const suggest = (body: object) => send('POST', '/api/posts/12/suggestions', JSON.stringify(body))

  beforeEach(() => {
    fake = aFakePostServices()
    fake.viewReader.read.mockReturnValue(view)
    // The writing never ends, so an answer that waited for it would never come.
    fake.drafter.draftAnother.mockReturnValue(new Promise(() => {}))
  })

  it('drafts for the group from POST .../opened, and answers with the view', async () => {
    const response = await send('POST', '/api/posts/12/opened')

    expect(fake.drafter.draftOpened).toHaveBeenCalledWith(12)
    expect(await response.json()).toEqual(view)
  })

  it('drafts nothing for a queued group from POST .../opened, and answers with the view', async () => {
    fake.queue.isQueued.mockReturnValue(true)

    const response = await send('POST', '/api/posts/12/opened')

    expect(fake.queue.isQueued).toHaveBeenCalledWith(12)
    expect(fake.drafter.draftOpened).not.toHaveBeenCalled()
    expect(await response.json()).toEqual(view)
  })

  describe('POST .../suggestions', () => {
    it('takes the group out of the Queue with no reason, before the run starts', async () => {
      await suggest({ isAgain: false, unsaved: [] })

      expect(fake.queue.remove).toHaveBeenCalledExactlyOnceWith(12)
      expect(fake.queue.remove).toHaveBeenCalledBefore(fake.drafter.draftAnother)
    })

    it('saves each unsaved text, then asks for another, and answers before it is written', async () => {
      const unsaved = [
        { key: null, text: 'Boats' },
        { key: 'a', text: '' },
      ]

      const response = await suggest({ isAgain: false, unsaved })

      expect(fake.texts.saveTyped.mock.calls).toEqual([
        [12, null, 'Boats'],
        [12, 'a', ''],
      ])
      expect(fake.drafter.draftAnother).toHaveBeenCalledWith(12)
      expect(fake.texts.saveTyped).toHaveBeenCalledBefore(fake.drafter.draftAnother)
      expect(response.status).toBe(202)
      expect(await response.json()).toEqual(view)
    })

    it('asks again for what failed when isAgain is true', async () => {
      await suggest({ isAgain: true, unsaved: [] })

      expect(fake.drafter.draftAgain).toHaveBeenCalledWith(12)
      expect(fake.drafter.draftAnother).not.toHaveBeenCalled()
    })

    it('throws and saves nothing when the post is locked', async () => {
      fake.deliveries.isLocked.mockReturnValue(true)

      await expect(
        suggest({ isAgain: false, unsaved: [{ key: null, text: 'Boats' }] }),
      ).rejects.toThrow(PostingRefusal.locked())

      expect(fake.texts.saveTyped).not.toHaveBeenCalled()
      expect(fake.queue.remove).not.toHaveBeenCalled()
      expect(fake.drafter.draftAnother).not.toHaveBeenCalled()
    })

    it.each([
      { unsaved: [] },
      { isAgain: false },
      { isAgain: false, unsaved: [null] },
      { isAgain: false, unsaved: [{ text: 'Boats' }] },
      { isAgain: false, unsaved: [{ key: null, text: 1 }] },
    ])('throws BadRequest when the body is %j', async (body) => {
      await expect(suggest(body)).rejects.toThrow(BadRequest)
    })

    it('throws BadRequest when the body is not JSON', async () => {
      const sending = send('POST', '/api/posts/12/suggestions', 'not JSON')

      await expect(sending).rejects.toThrow(BadRequest)
    })
  })

  describe('POST .../suggestions/undo', () => {
    it('brings the texts back, and answers with the view', async () => {
      const response = await send('POST', '/api/posts/12/suggestions/undo')

      expect(fake.texts.undo).toHaveBeenCalledWith(12)
      expect(await response.json()).toEqual(view)
    })

    it('throws when the post is locked', async () => {
      fake.deliveries.isLocked.mockReturnValue(true)

      await expect(send('POST', '/api/posts/12/suggestions/undo')).rejects.toThrow(
        PostingRefusal.locked(),
      )

      expect(fake.texts.undo).not.toHaveBeenCalled()
    })
  })

  it('gives each post being written, with how many texts are awaited', async () => {
    const texts = [
      aTextState({ isAwaited: true }),
      aTextState({ key: 'a', isAwaited: true }),
      aTextState({ key: 'b' }),
    ]
    fake.suggestions.listSuggestions.mockReturnValue([
      aSuggestion({ postId: 12, state: 'writing', texts }),
      aSuggestion({ postId: 13, state: 'failed', texts }),
    ])

    const response = await send('GET', '/api/suggestions')

    expect(await response.json()).toEqual([{ postId: 12, awaitedCount: 2 }])
  })
})
