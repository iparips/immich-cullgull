import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession, aCullState } from '../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../testUtils/a-photo'
import { stubResizeObserver } from '../../../../testUtils/fake-layout'
import type { CullSession } from '../../../session/cull-session'
import { SelectionComparison } from '../../../hooks/side-by-side/selection-comparison'
import { CompareView } from '../compare-view'

describe('CompareView of photos in no group', () => {
  const photos = [aPhoto({ id: 'a' }), aPhoto({ id: 'b', isVideo: true }), aPhoto({ id: 'c' })]
  const [onChange, onClose] = [vi.fn(), vi.fn()]
  let session: CullSession
  let downloadFullSize: ReturnType<typeof aPageApi>['downloadFullSize']

  beforeEach(() => {
    vi.clearAllMocks()
    stubResizeObserver()
    session = aCullSession({ state: aCullState({ photos, pickedIds: ['a'] }) })
    const fake = aPageApi()
    downloadFullSize = fake.downloadFullSize.mockReturnValue(new Promise(() => {}))
    const comparison = new SelectionComparison(session, ['a', 'b'], onChange)
    render(<CompareView api={fake.api} {...{ session, comparison, onClose }} />)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows them, and downloads full size for all but a video', async () => {
    expect(document.querySelectorAll('.tile')).toHaveLength(2)
    await vi.waitFor(() => expect(downloadFullSize).toHaveBeenCalledOnce())
  })

  it('takes the focused photo out, and changes no group', () => {
    fireEvent.click(screen.getByText('Take out (U)'))

    expect(onChange).toHaveBeenCalledWith(['b'])
    expect(session.update).not.toHaveBeenCalled()
  })

  it('deletes the unpicked among them, and no group', () => {
    fireEvent.click(screen.getByText('Delete the 1 unpicked (Shift+D)'))

    expect(session.trashUnpicked).toHaveBeenCalledWith(['a', 'b'])
  })

  it('closes without marking a group looked at, and offers no next group', () => {
    fireEvent.keyDown(document.body, { key: 'Escape' })

    expect(onClose).toHaveBeenCalledOnce()
    expect(session.moveOn).not.toHaveBeenCalled()
    expect(screen.queryByText('Next group (N)')).toBeNull()
  })
})
