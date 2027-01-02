// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { aDatabaseWithGroup, aDraftingSide, saveGroup } from '../../testUtils/a-drafting-side'
import { aNewAttempt } from '../../testUtils/a-delivery'
import { aPixelfedAccount } from '../../testUtils/a-pixelfed-account'

describe('DraftPlanReader', () => {
  describe('read', () => {
    it('holds the photos that will be sent, when the post has more', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a', 'b', 'c', 'd', 'e'))

      const sent = side.reader.read(1)?.sentPhotos.map(({ found }) => found.assetId)

      expect(sent).toEqual(['a', 'b', 'c', 'd'])
    })

    it('gives null when the post is locked', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a'))
      side.deliveries.begin(1, aPixelfedAccount(), aNewAttempt())

      expect(side.reader.read(1)).toBeNull()
    })

    it('gives null when the post has no photo', async () => {
      const database = aDatabaseWithGroup('a')
      const side = await aDraftingSide(database)
      saveGroup(database, [])

      expect(side.reader.read(1)).toBeNull()
    })

    it('gives null when there is no such post', async () => {
      const side = await aDraftingSide(aDatabaseWithGroup('a'))

      expect(side.reader.read(7)).toBeNull()
    })

    it('gives null when no account is connected', async () => {
      const database = aDatabaseWithGroup('a')
      const side = await aDraftingSide(database)
      database.exec('DELETE FROM account')

      expect(side.reader.read(1)).toBeNull()
    })
  })
})
