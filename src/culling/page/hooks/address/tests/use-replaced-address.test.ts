import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AlbumAddress } from '../../../address/album-address'
import { ReplacedPhotos } from '../../../session/crops/replaced-photos'
import { useReplacedAddress } from '../use-replaced-address'

describe('useReplacedAddress', () => {
  const address = AlbumAddress.build('album-1').moveToPhoto('a')
  const renderAddress = (replacedPhotos: ReplacedPhotos) => {
    const replace = vi.fn()
    const moves = { push: vi.fn(), pushFrom: vi.fn(), replace }
    const navigation = { ...moves, address, notice: 'It has gone.', step: 3 }
    const { result } = renderHook(() => useReplacedAddress(navigation, replacedPhotos))
    return { shown: result.current, replace }
  }

  it('leads to the new photo at the same step, and keeps the notice', () => {
    const { shown, replace } = renderAddress(new ReplacedPhotos().replace('a', 'z'))

    const newAddress = AlbumAddress.build('album-1').moveToPhoto('z')
    expect(shown).toMatchObject({ address: newAddress, notice: 'It has gone.', step: 3 })
    expect(replace.mock.calls).toEqual([[newAddress, 'It has gone.']])
  })

  it('leaves the address of a photo that nothing replaced', () => {
    const { shown, replace } = renderAddress(new ReplacedPhotos())

    expect(shown.address).toBe(address)
    expect(replace).not.toHaveBeenCalled()
  })
})
