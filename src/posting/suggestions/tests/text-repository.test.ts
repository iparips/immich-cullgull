// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { PostingRefusal } from '../../models/posting-refusal'
import type { SqlDatabase } from '../../store'
import { aDatabaseWithTrams } from '../../testUtils/a-publishing-side'
import { buildGroupStores } from '../../testUtils/group-stores'
import { TextRepository } from '../text-repository'

describe('TextRepository', () => {
  let database: SqlDatabase
  let texts: TextRepository
  const readTexts = () =>
    database
      .prepare('SELECT asset_id, origin, is_awaited FROM suggested_text ORDER BY asset_id')
      .all()
      .map((row) => Object.values(row as object) as unknown[])
  const readState = () =>
    (database.prepare('SELECT state FROM suggestion').get() as { state: string }).state

  beforeEach(() => {
    database = aDatabaseWithTrams()
    texts = new TextRepository(database, buildGroupStores(database).posts)
  })

  describe('saveTyped', () => {
    it('keeps the origin, and that it is awaited, when the text is the stored one', () => {
      database.exec("INSERT INTO suggested_text VALUES (1, '', 'untouched', 1, NULL, NULL, NULL)")

      texts.saveTyped(1, null, 'Trams at night')

      expect(readTexts()).toEqual([['', 'untouched', 1]])
    })

    it.each(['Boats', ''])('saves %j as typed, and no longer awaited', (text) => {
      database.exec("INSERT INTO suggested_text VALUES (1, 'b', 'untouched', 1, NULL, NULL, NULL)")

      texts.saveTyped(1, 'b', text)

      expect(buildGroupStores(database).posts.findPost(1)?.photos[1].altText).toBe(text)
      expect(readTexts()).toEqual([['b', 'typed', 0]])
    })

    it.each([
      ['failed', 'idle'],
      ['writing', 'writing'],
    ])('turns a post that is %s to %s when nothing is awaited any more', (before, after) => {
      database.exec(`INSERT INTO suggestion (post_id, state) VALUES (1, '${before}')`)
      database.exec("INSERT INTO suggested_text VALUES (1, '', 'untouched', 1, NULL, NULL, NULL)")

      texts.saveTyped(1, null, 'Boats')

      expect(readState()).toBe(after)
    })

    it('throws and keeps no origin when the photo is not in the post', () => {
      expect(() => texts.saveTyped(1, 'z', 'A boat')).toThrow(PostingRefusal.notHere())

      expect(readTexts()).toEqual([])
    })
  })
})
