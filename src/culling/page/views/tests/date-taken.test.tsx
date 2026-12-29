import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { aPhoto } from '../../../../shared/testUtils/a-photo'
import { DateTaken } from '../date-taken'

describe('DateTaken', () => {
  afterEach(cleanup)

  it.each([
    [true, '28 Feb 2026, 3:52:05 pm', 'Date taken'],
    [
      false,
      '28 Feb 2026, 3:52:05 pm (?)',
      'The file names no camera, so this may be when it was saved',
    ],
  ])('shows the local time when hasCameraDetails is %s', (hasCameraDetails, text, title) => {
    const takenAt = new Date(2026, 1, 28, 15, 52, 5).toISOString()

    const { container } = render(<DateTaken photo={aPhoto({ takenAt, hasCameraDetails })} />)

    const element = container.querySelector('time')
    // The space before am or pm differs between versions of the browser's date data.
    expect([element?.textContent.replace(/\s/g, ' '), element?.title]).toEqual([text, title])
  })
})
