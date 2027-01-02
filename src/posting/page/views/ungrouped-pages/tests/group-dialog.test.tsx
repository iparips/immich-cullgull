import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { stubGridLayout } from '../../../../../shared/testUtils/fake-grid-layout'
import { aGroupingAnswer, aGroupView, aPhotoView } from '../../../../testUtils/a-posts-view'
import { aLooseView, clickPhoto, press, readSelected, renderUngrouped } from './render-ungrouped'

describe('GroupDialog', () => {
  const trams = aGroupView({
    postId: 12,
    title: 'Trams',
    tagName: 'cullgull/2026-12/trams',
    photos: [aPhotoView()],
  })
  let removeLayout: () => void
  const getDialog = () => within(screen.getByRole('dialog', { name: 'Group 2 photos' }))
  const type = (label: string, value: string) =>
    fireEvent.change(getDialog().getByLabelText(label), { target: { value } })
  const getMainButton = (name: string) =>
    getDialog().getByRole<HTMLButtonElement>('button', { name })
  /** With photos a and b of three selected. */
  const openDialog = async () => {
    const fake = await renderUngrouped(aLooseView('abc', { groups: [trams] }))
    clickPhoto('a')
    clickPhoto('b')
    press('g')
    return fake
  }

  beforeEach(() => {
    removeLayout = stubGridLayout(4)
  })

  afterEach(() => {
    cleanup()
    removeLayout()
  })

  it('shows the whole tag, and sends the title, slug and photos from "Group"', async () => {
    const fake = await openDialog()
    expect(getMainButton('Group').disabled).toBe(true)

    type('Title', ' Boats ')
    expect(getDialog().getByText('Tags them cullgull/2026-12/boats in Immich')).toBeDefined()
    fireEvent.click(getMainButton('Group'))

    const name = { title: 'Boats', slug: '2026-12/boats' }
    expect(fake.makeGroup).toHaveBeenCalledWith(name, ['a', 'b'])
    expect(getMainButton('Grouping').disabled).toBe(true)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('asks for a slug when the title has no letter or number', async () => {
    await openDialog()

    type('Title', '!!!')

    const text = 'Type a slug too: this title has no letter or number.'
    expect(getDialog().getByText(text)).toBeDefined()
    expect(getMainButton('Group').disabled).toBe(true)
  })

  it('gives an example when the slug does not fit', async () => {
    await openDialog()

    type('Slug', 'boats')

    expect(getDialog().getByText('A slug looks like 2026-12/lisbon-trams.')).toBeDefined()
    expect(getMainButton('Group').disabled).toBe(true)
  })

  it('adds to the group that has the tag already', async () => {
    const fake = await openDialog()

    type('Title', 'Trams')
    expect(getDialog().getByText('Trams has this tag already, with 1 photo.')).toBeDefined()
    fireEvent.click(getMainButton('Add to Trams'))

    expect(fake.addPhotos).toHaveBeenCalledWith(12, ['a', 'b'])
    expect(fake.makeGroup).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('shows a refusal, and keeps what was typed', async () => {
    const fake = await openDialog()
    fake.makeGroup.mockRejectedValue(new Error('No longer here.'))
    type('Title', 'Boats')

    fireEvent.click(getMainButton('Group'))

    expect((await getDialog().findByRole('alert')).textContent).toBe('No longer here.')
    expect(getDialog().getByLabelText<HTMLInputElement>('Title').value).toBe('Boats')
  })

  it('closes on a problem, with the photos still loose selected', async () => {
    const fake = await openDialog()
    const problem = 'Immich refused 1 photo: b.jpg. They may belong to another user.'
    const view = aLooseView('abc')
    const loosePhotos = view.loosePhotos.filter(({ id }) => id !== 'a')
    fake.makeGroup.mockResolvedValue(
      aGroupingAnswer({ view: { ...view, loosePhotos }, changedIds: ['a'], problem }),
    )
    type('Title', 'Boats')

    fireEvent.click(getMainButton('Group'))

    expect((await screen.findByRole('alert')).textContent).toBe(problem)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(readSelected()).toEqual(['b'])
  })

  it('keeps the selection when it is cancelled', async () => {
    await openDialog()

    fireEvent.click(getMainButton('Cancel'))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(readSelected()).toEqual(['a', 'b'])
  })
})
