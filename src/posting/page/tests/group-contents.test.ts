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

  it('leaves the name out when there is no title', () => {
    expect(GroupContents.describe(untitled)).toBe('1 photo')
    expect(GroupContents.describeWithTags(untitled)).toBe('1 photo')
  })
})
