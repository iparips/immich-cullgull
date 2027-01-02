// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { BadRequest } from '../../../../shared/server'
import { aPostsView } from '../../../testUtils/a-posts-view'
import { aFakePostServices } from '../../../testUtils/fake-post-services'
import { PostingRouter } from '../posting-router'
import { SettingsController } from '../settings-controller'

describe('SettingsController', () => {
  describe('PUT /api/settings/suggestions', () => {
    const view = aPostsView({ mistral: { hasKey: true, isOn: false } })
    const save = async (body: string) => {
      const fake = aFakePostServices()
      fake.viewReader.read.mockReturnValue(view)
      const router = new PostingRouter(new SettingsController(fake.services).routes)
      const url = 'http://posts.test/api/settings/suggestions'
      const response = (await router.handle(new Request(url, { method: 'PUT', body }))) as Response
      return { fake, response }
    }

    it('saves the tick, and answers with the view', async () => {
      const { fake, response } = await save('{"isOn":false}')

      expect(fake.suggestionSettings.saveIsOn).toHaveBeenCalledWith(false)
      expect(await response.json()).toEqual(view)
    })

    it.each(['{"isOn":"yes"}', '{}', 'null', 'not JSON'])(
      'throws BadRequest when the body is %s',
      async (body) => {
        await expect(save(body)).rejects.toThrow(BadRequest)
      },
    )
  })
})
