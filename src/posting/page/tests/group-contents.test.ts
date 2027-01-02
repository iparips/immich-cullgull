import { describe, expect, it } from 'vitest'
import { aGroupView } from '../../testUtils/a-posts-view'
import { GroupContents } from '../group-contents'

describe('GroupContents', () => {
  const untitled = aGroupView({ name: '2026-12/trams', title: null })
  const titled = aGroupView({ name: '2026-12/trams', title: 'Trams' })

  it('gives the title, or else the name, from getTitle', () => {
    expect([titled, untitled].map((group) => GroupContents.getTitle(group))).toEqual([
      'Trams',
      '2026-12/trams',
    ])
  })

  it('starts with the name when there is a title', () => {
    expect(GroupContents.describe(titled)).toBe('2026-12/trams, 1 photo')
    expect(GroupContents.describeWithTags(titled)).toBe('2026-12/trams, 1 photo')
  })

  it.each([
    ['publishing', true],
    ['unknown', true],
    ['failed', false],
  ] as const)('says from isLocked whether a %s group is: %s', (state, isLocked) => {
    const delivery = { state, reason: null, fault: null, checkAfter: null, progress: null }

    expect(GroupContents.isLocked(aGroupView({ delivery }))).toBe(isLocked)
  })

  it('says from isLocked that a group never sent is not', () => {
    expect(GroupContents.isLocked(aGroupView({ delivery: null }))).toBe(false)
  })

  it('leaves the name out when there is no title', () => {
    expect(GroupContents.describe(untitled)).toBe('1 photo')
    expect(GroupContents.describeWithTags(untitled)).toBe('1 photo')
  })
})
