import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FileSize } from '../file-size'

describe('FileSize', () => {
  afterEach(cleanup)

  it.each([
    [999_000, '999 KB', '999,000 bytes'],
    [1_000_000, '1.00 MB', '1,000,000 bytes'],
  ])('shows %d bytes as %s, with every byte in its title', (bytes, text, title) => {
    const element = render(<FileSize bytes={bytes} />).container.querySelector('p')

    expect([element?.textContent, element?.title]).toEqual([text, title])
  })
})
