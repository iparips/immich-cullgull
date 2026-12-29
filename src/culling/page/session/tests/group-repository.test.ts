import { afterEach, describe, expect, it, vi } from 'vitest'
import { aGroup } from '../../../testUtils/a-group'
import { GroupRepository } from '../group-repository'

const KEY = 'immich-keepers.groups.album-1'
const groups = [
  aGroup({ photoIds: ['a', 'b'], isMadeByHand: true }),
  aGroup({ photoIds: ['c', 'd'] }),
]
const open = (albumId = 'album-1', signal = new AbortController().signal) =>
  new GroupRepository(albumId, signal)
const refuse = () =>
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new Error('Storage is off')
  })

describe('GroupRepository', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('read', () => {
    it('returns the groups saved for the album', () => {
      open().save(groups)

      expect(open().read()).toEqual(groups)
    })

    it('returns none when groups were saved for another album', () => {
      open('album-2').save(groups)

      expect(open().read()).toEqual([])
    })

    it.each([
      ['not JSON', '[{'],
      ['not a list', '{}'],
      ['a list holding null', '[null]'],
      ['a group with no ID', '[{"photoIds":["a"],"isMadeByHand":true}]'],
      ['a group with no photos', '[{"id":"g","isMadeByHand":true}]'],
      [
        'a group with a photo ID that is no text',
        '[{"id":"g","photoIds":[1],"isMadeByHand":true}]',
      ],
      ['a group that does not say who made it', '[{"id":"g","photoIds":["a"]}]'],
    ])('returns none when the entry is %s', (_, text) => {
      window.localStorage.setItem(KEY, text)

      expect(open().read()).toEqual([])
    })

    it('returns none when the browser refuses', () => {
      refuse()

      expect(open().read()).toEqual([])
    })
  })

  describe('save', () => {
    it('removes the entry when no groups are left', () => {
      const groupRepository = open()
      groupRepository.save(groups)

      expect(groupRepository.save([])).toBe(true)

      expect(window.localStorage.getItem(KEY)).toBeNull()
    })

    it('leaves the entry as another tab wrote it when the groups are those read', () => {
      open().save(groups)
      const groupRepository = open()
      const read = groupRepository.read()
      open().save(groups.slice(1))

      expect(groupRepository.save(read)).toBe(true)

      expect(open().read()).toEqual(groups.slice(1))
    })

    it('leaves the entry as it was once the album has been closed', () => {
      open().save(groups)

      expect(open('album-1', AbortSignal.abort()).save([aGroup()])).toBe(true)

      expect(open().read()).toEqual(groups)
    })

    it('returns false when the browser refuses, then true for the same groups', () => {
      refuse()
      const groupRepository = open()

      expect([groupRepository.save(groups), groupRepository.save(groups)]).toEqual([false, true])
    })
  })
})
