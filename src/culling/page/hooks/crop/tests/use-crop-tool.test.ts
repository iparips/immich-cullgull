import { cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aCropStart } from '../../../../testUtils/a-crop-start'
import { aCullSession } from '../../../../testUtils/a-cull-session'
import { aPageApi } from '../../../../testUtils/a-page-api'
import { aPhoto } from '../../../../../shared/testUtils/a-photo'
import { useCropTool } from '../use-crop-tool'

describe('useCropTool', () => {
  let fake: ReturnType<typeof aPageApi>
  const renderTool = () => {
    const ports = { api: fake.api, session: aCullSession(), photo: aPhoto({ id: 'a' }) }
    return renderHook(() => useCropTool({ ...ports, onClose: () => {} }))
  }

  beforeEach(() => {
    fake = aPageApi()
  })

  afterEach(cleanup)

  it('reads the photo once, and stops when the tool closes', () => {
    fake.readCropStart.mockReturnValue(new Promise(() => {}))

    const { rerender, unmount } = renderTool()
    rerender()
    unmount()

    const [[photoId, signal]] = fake.readCropStart.mock.calls
    expect(fake.readCropStart).toHaveBeenCalledOnce()
    expect(photoId).toBe('a')
    expect(signal.aborted).toBe(true)
  })

  it('opens the draft once the photo is read', async () => {
    fake.readCropStart.mockResolvedValue(aCropStart())

    const { result } = renderTool()

    await waitFor(() => expect(result.current.draft?.frame.width).toBe(4000))
    expect(result.current.failure).toBeNull()
  })

  it('gives the reason when the photo cannot be read', async () => {
    fake.readCropStart.mockRejectedValue(new Error('It has no size.'))

    const { result } = renderTool()

    await waitFor(() =>
      expect(result.current.failure).toBe(
        'The photo could not be opened for cropping. It has no size.',
      ),
    )
    expect(result.current.draft).toBeNull()
  })
})
