import { act, cleanup, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { aGroupingAnswer, aGroupView } from '../../../testUtils/a-posts-view'
import type { GroupingAnswer } from '../../../wire/models/grouping'
import { anAlbumView, renderPosts } from '../group-pages/tests/render-posts'

describe('GroupingNotice', () => {
  const view = anAlbumView({
    groups: [aGroupView({ postId: 12, title: 'Trams' })],
    loosePhotos: [aPhoto({ id: 'd' })],
  })
  const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
  const pressZ = () => fireEvent.keyDown(window, { key: 'z' })
  let fake: ReturnType<typeof renderPosts>
  /** Adds photo d to the group of trams from the menu. */
  const addPhoto = async (fields: Partial<GroupingAnswer> = {}) => {
    fake.addPhotos.mockResolvedValue(aGroupingAnswer({ view, changedIds: ['d'], ...fields }))
    fireEvent.contextMenu(await screen.findByRole('img'))
    click(/^Add to/)
    await screen.findByText('1 photo added to Trams.')
  }

  beforeEach(() => {
    fake = renderPosts(view, '#/ungrouped')
  })

  afterEach(cleanup)

  it('takes the grouping back from "Undo", and says so', async () => {
    await addPhoto()
    fake.undoGrouping.mockResolvedValue(aGroupingAnswer({ view, changedIds: ['d'] }))

    click(/^Undo/)

    expect(fake.undoGrouping).toHaveBeenCalledWith(12, ['d'])
    await screen.findByText('1 photo taken off Trams again.')
    expect(screen.queryByRole('button', { name: /^Undo/ })).toBeNull()
  })

  it('goes from "Close", and Z then does nothing', async () => {
    await addPhoto()

    click('Close')
    pressZ()

    expect(screen.queryByText('1 photo added to Trams.')).toBeNull()
    expect(fake.undoGrouping).not.toHaveBeenCalled()
  })

  it('stays when the user goes to another page', async () => {
    await addPhoto()

    act(() => {
      window.history.replaceState(null, '', '/#/groups')
      window.dispatchEvent(new Event('hashchange'))
    })

    expect(screen.getByRole('link', { current: 'page' }).textContent).toBe('Groups')
    expect(screen.getByText('1 photo added to Trams.')).toBeDefined()
  })

  it('gives a problem as an alert, after the line on what changed', async () => {
    const problem = 'Immich refused 1 photo: b.jpg. They may belong to another user.'

    await addPhoto({ problem })

    const alert = screen.getByRole('alert')
    expect(alert.textContent).toBe(problem)
    expect(alert.previousElementSibling?.textContent).toBe('1 photo added to Trams.')
  })
})
