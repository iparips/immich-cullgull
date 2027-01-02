// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { TagPattern } from '../../rules'
import { anAttempt, anUpload } from '../../testUtils/a-delivery'
import { aPost } from '../../testUtils/a-post'
import { HistoryBuilder } from '../history-builder'

describe('HistoryBuilder', () => {
  const published = {
    post: aPost({ id: 12, title: 'Trams', caption: 'Changed since', photos: [] }),
    attempt: anAttempt({
      caption: 'Trams at night',
      account: { server: 'https://old.example', id: '1', username: 'ada' },
      uploads: [anUpload({ altText: 'A tram' }), anUpload({ altText: '' })],
    }),
    link: 'https://old.example/p/ada/77',
    publishedAt: '2027-01-02T10:00:03.000Z',
    unpostedCount: 2,
  }

  describe('build', () => {
    it('gives the text and the account of the attempt, whatever the group holds by now', () => {
      expect(new HistoryBuilder(new TagPattern()).build(published)).toEqual({
        postId: 12,
        name: '2026-12/trams',
        tagName: 'cullgull/2026-12/trams',
        title: 'Trams',
        caption: 'Trams at night',
        altTexts: ['A tram', ''],
        username: 'ada',
        server: 'old.example',
        link: 'https://old.example/p/ada/77',
        publishedAt: '2027-01-02T10:00:03.000Z',
        unpostedCount: 2,
      })
    })
  })
})
