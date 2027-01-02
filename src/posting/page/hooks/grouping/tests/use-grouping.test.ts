import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aPostsApi } from '../../../../testUtils/a-posts-api'
import {
  aGroupingAnswer,
  aGroupView,
  aPhotoView,
  aPostsView,
} from '../../../../testUtils/a-posts-view'
import type { GroupingAnswer } from '../../../../wire/models/grouping'
import { usePosts } from '../../use-posts'
import { type Grouping, useGrouping } from '../use-grouping'

const name = { title: 'Trams', slug: '2026-12/trams' }
const trams = aGroupView({ postId: 12, title: 'Trams', caption: '' })
const view = aPostsView({ groups: [trams] })
const made = aGroupingAnswer({ view, postId: 12, changedIds: ['a', 'b'] })
const madeReport = { text: 'Trams: 2 photos grouped.', problem: null }

describe('useGrouping', () => {
  let fake: ReturnType<typeof aPostsApi>
  const render = async () => {
    const { result } = renderHook(() => {
      const posts = usePosts(fake.api)
      return { posts, grouping: useGrouping(fake.api, posts) }
    })
    await act(() => Promise.resolve())
    const run = (changeFn: (grouping: Grouping) => unknown) =>
      act(async () => void (await changeFn(result.current.grouping)))
    return { result, run }
  }
  const renderMade = async (answer: GroupingAnswer = made) => {
    fake.makeGroup.mockResolvedValue(answer)
    const rendered = await render()
    await rendered.run((grouping) => grouping.makeGroup(name, ['a', 'b', 'c']))
    return rendered
  }

  beforeEach(() => {
    fake = aPostsApi()
  })

  describe('when a group was made', () => {
    it('shows the new view, the report and an undo', async () => {
      const { result } = await renderMade()

      expect(fake.makeGroup).toHaveBeenCalledWith(name, ['a', 'b', 'c'])
      expect(result.current.posts.view).toEqual(view)
      expect(result.current.grouping.report).toEqual(madeReport)
      expect(result.current.grouping.undoFn).not.toBeNull()
    })

    it('sends the changed photos alone from undoFn, which is then gone', async () => {
      const { result, run } = await renderMade()
      fake.undoGrouping.mockResolvedValue(made)

      await run((grouping) => grouping.undoFn?.())

      expect(fake.undoGrouping).toHaveBeenCalledWith(12, ['a', 'b'])
      expect(result.current.grouping.report?.text).toBe('2 photos taken off Trams again.')
      expect(result.current.grouping.undoFn).toBeNull()
    })

    it('undoes the second when photos were added to another group since', async () => {
      const { result, run } = await renderMade()
      const boats = aGroupView({ postId: 13, title: 'Boats' })
      fake.addPhotos.mockResolvedValue(aGroupingAnswer({ postId: 13, changedIds: ['c'] }))
      await run((grouping) => grouping.addPhotos(boats, ['c']))
      expect(result.current.grouping.report?.text).toBe('1 photo added to Boats.')

      await run((grouping) => grouping.undoFn?.())

      expect(fake.undoGrouping.mock.calls).toEqual([[13, ['c']]])
    })

    it('has nothing to undo once photos were taken out', async () => {
      const { result, run } = await renderMade()
      fake.takeOut.mockResolvedValue(aGroupingAnswer({ changedIds: ['a'] }))

      await run((grouping) => grouping.takeOut(trams, ['a']))

      expect(fake.takeOut).toHaveBeenCalledWith(12, ['a'])
      expect(result.current.grouping.report?.text).toBe('1 photo taken out of Trams.')
      expect(result.current.grouping.undoFn).toBeNull()
    })

    it('has no report and nothing to undo once the notice is closed', async () => {
      const { result, run } = await renderMade()

      await run((grouping) => grouping.closeNotice())

      expect([result.current.grouping.report, result.current.grouping.undoFn]).toEqual([null, null])
    })

    it('keeps the report and the undo when the next one is refused, and throws', async () => {
      const { result, run } = await renderMade()
      fake.makeGroup.mockRejectedValue(new Error('No longer here.'))

      await run((grouping) =>
        expect(grouping.makeGroup(name, ['c'])).rejects.toThrow('No longer here.'),
      )

      expect(result.current.grouping.report).toEqual(madeReport)
      expect(result.current.grouping.undoFn).not.toBeNull()
    })

    it('adds the refusal to the report, and can try again, when undoing is refused', async () => {
      const { result, run } = await renderMade()
      fake.undoGrouping.mockRejectedValue(new Error('No longer here.'))

      await run((grouping) => grouping.undoFn?.())

      expect(result.current.grouping.report).toEqual({ ...madeReport, problem: 'No longer here.' })
      expect(result.current.grouping.undoFn).not.toBeNull()
    })

    it('changes one at a time, with nothing to undo meanwhile', async () => {
      const { result, run } = await renderMade()
      fake.takeOut.mockReturnValue(new Promise(() => {}))

      await run((grouping) => grouping.takeOut(trams, ['a']))

      expect([result.current.grouping.isChanging, result.current.grouping.undoFn]).toEqual([
        true,
        null,
      ])
    })
  })

  it.each([
    ['caption', { caption: 'Trams at night' }],
    ['alt text', { caption: '', photos: [aPhotoView({ altText: 'A tram' })] }],
  ])('says that the earlier text is back when the group has a %s', async (_, fields) => {
    const groups = [aGroupView({ postId: 12, title: 'Trams', ...fields })]
    const { result } = await renderMade({ ...made, view: aPostsView({ groups }) })

    expect(result.current.grouping.report?.text).toBe(
      'Trams: 2 photos grouped. Its earlier text is back.',
    )
  })

  it.each([
    ['title', name, 'Trams'],
    ['slug when it has no title', { ...name, title: '' }, '2026-12/trams'],
  ])('names a group the view lacks by its %s', async (_, sentName, groupName) => {
    fake.makeGroup.mockResolvedValue({ ...made, view: aPostsView() })
    const { result, run } = await render()

    await run((grouping) => grouping.makeGroup(sentName, ['a', 'b']))

    expect(result.current.grouping.report?.text).toBe(`${groupName}: 2 photos grouped.`)
  })

  it('gives the problem, and nothing to undo, when no photo changed', async () => {
    const problem = 'Immich had nothing to change.'
    const { result } = await renderMade(aGroupingAnswer({ changedIds: [], problem }))

    expect(result.current.grouping.report).toEqual({ text: null, problem })
    expect(result.current.grouping.undoFn).toBeNull()
  })

  it('gives the refusal as the problem when taking out is refused', async () => {
    fake.takeOut.mockRejectedValue(new Error('No longer here.'))
    const { result, run } = await render()

    await run((grouping) => grouping.takeOut(trams, ['a']))

    expect(result.current.grouping.report).toEqual({ text: null, problem: 'No longer here.' })
  })
})
