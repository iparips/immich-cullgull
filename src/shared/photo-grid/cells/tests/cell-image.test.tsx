import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../testUtils/a-photo'
import { CellImage, type GetImageUrlFn } from '../cell-image'

const photo = aPhoto({ fileName: 'beach.jpg' })
const getImageUrl: GetImageUrlFn = ({ id }, size) => `/pictures/${id}/${size}`
const findPreview = () => document.querySelector<HTMLImageElement>('img[src*="preview"]')
const renderWithPreview = () => {
  const { rerender } = render(
    <CellImage photo={photo} imageSize="preview" getImageUrlFn={getImageUrl} />,
  )
  const preview = findPreview() as HTMLImageElement
  return { preview, rerender }
}

describe('CellImage', () => {
  afterEach(cleanup)

  it('shows the thumbnail alone when asked for thumbnails', () => {
    render(<CellImage photo={photo} imageSize="thumbnail" getImageUrlFn={getImageUrl} />)

    expect(screen.getByAltText('beach.jpg').getAttribute('src')).toContain('thumbnail')
    expect(findPreview()).toBeNull()
  })

  describe('asked for previews', () => {
    it('shows the thumbnail, with the preview hidden, until the preview loads', () => {
      const { preview } = renderWithPreview()

      expect(screen.getByAltText('beach.jpg').getAttribute('src')).toContain('thumbnail')
      expect(preview.classList.contains('loading')).toBe(true)
    })

    it('shows the preview once it has loaded', () => {
      const { preview } = renderWithPreview()

      fireEvent.load(preview)

      expect(preview.classList.contains('loading')).toBe(false)
    })

    it('hides the preview again until that of a new edit loads', () => {
      const { preview, rerender } = renderWithPreview()
      fireEvent.load(preview)

      const edited = { ...photo, isEdited: true, pictureVersion: 'v2' }
      rerender(<CellImage photo={edited} imageSize="preview" getImageUrlFn={getImageUrl} />)

      expect(findPreview()?.classList.contains('loading')).toBe(true)
    })

    it('stops loading the preview when it is taken away', () => {
      const { preview, rerender } = renderWithPreview()

      rerender(<CellImage photo={photo} imageSize="thumbnail" getImageUrlFn={getImageUrl} />)

      expect(preview.hasAttribute('src')).toBe(false)
    })

    it('does not let the preview be dragged', () => {
      expect(renderWithPreview().preview.getAttribute('draggable')).toBe('false')
    })
  })
})
