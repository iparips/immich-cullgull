import { describe, expect, it } from 'vitest'
import { ImmichError } from '../../../../shared/immich'
import { PostingRefusal } from '../../../models/posting-refusal'
import { PixelfedError, PixelfedRefusal } from '../../../pixelfed'
import { AttemptFaults } from '../attempt-faults'

const SERVER = 'https://pixelfed.example'
const refuse = (status: number) => PixelfedRefusal.build(SERVER, status, { message: 'No' })

describe('AttemptFaults', () => {
  describe('find', () => {
    it.each([
      [null, 'server'],
      [401, 'server'],
      [403, 'server'],
      [408, 'server'],
      [429, 'server'],
      [500, 'server'],
      [404, 'group'],
    ])('reads status %s of Immich as the fault of the %s', (status, fault) => {
      expect(AttemptFaults.find('prepare', new ImmichError('No', status))).toBe(fault)
    })

    it.each([
      ['no answer', 'upload', PixelfedError.unreachable(SERVER), 'server'],
      ['408', 'upload', refuse(408), 'server'],
      ['429 to the final request', 'create', refuse(429), 'server'],
      ['500', 'upload', refuse(500), 'server'],
      ['an answer that is not of Pixelfed', 'upload', PixelfedError.notPixelfed(SERVER), 'server'],
      ['a page of HTML with 404', 'upload', PixelfedError.notPixelfed(SERVER, 404), 'server'],
      ['a redirect', 'verify', PixelfedError.redirected(SERVER, 'other.example', 301), 'server'],
      ['422 when the account is read', 'verify', refuse(422), 'server'],
      ['403 when the account is read', 'verify', refuse(403), 'access'],
      ['401 to an upload', 'upload', refuse(401), 'access'],
      ['403 to an upload', 'upload', refuse(403), 'group'],
      ['422 to the final request', 'create', refuse(422), 'group'],
    ] as const)('reads %s at %s as it should: %s', (_, step, error, fault) => {
      expect(AttemptFaults.find(step, error)).toBe(fault)
    })

    it.each([
      ['a photo too large', new PostingRefusal('Too large'), 'group'],
      ['a picture that cannot be made', new Error('Unsupported image format'), 'group'],
      [
        'a file that cannot be read',
        Object.assign(new Error('No such file'), { code: 'ENOENT' }),
        'server',
      ],
    ])('reads %s in the prepare step as it should', (_, error, fault) => {
      expect(AttemptFaults.find('prepare', error)).toBe(fault)
    })

    it('reads any other error after the prepare step as the fault of the server', () => {
      expect(AttemptFaults.find('create', new Error('Disk full'))).toBe('server')
    })
  })
})
