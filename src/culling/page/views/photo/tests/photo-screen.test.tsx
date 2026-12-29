import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { stubResizeObserver } from '../../../../testUtils/fake-layout'
import { PhotoScreen } from '../photo-screen'

describe('PhotoScreen', () => {
  const onClose = vi.fn()
  const press = (key: string) => fireEvent.keyDown(document.body, { key })

  beforeEach(() => {
    vi.clearAllMocks()
    stubResizeObserver()
    const { api, downloadFullSize, readCropStart } = aPageApi()
    downloadFullSize.mockReturnValue(new Promise(() => {}))
    readCropStart.mockReturnValue(new Promise(() => {}))
    const photo = aPhoto({ id: 'a' })
    const ports = { api, session: aCullSession(), photo, listed: [photo] }
    render(<PhotoScreen {...ports} onShow={vi.fn()} onCompare={vi.fn()} onClose={onClose} />)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the crop tool in place of the photo, and the photo again on Escape', () => {
    press('r')
    expect(screen.getByText('Opening the photo')).toBeTruthy()
    expect(screen.queryByText('Crop (R)')).toBeNull()

    press('Escape')

    expect(screen.getByText('Crop (R)')).toBeTruthy()
    expect(onClose).not.toHaveBeenCalled()
  })
})
