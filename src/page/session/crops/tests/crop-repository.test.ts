import { afterEach, describe, expect, it, vi } from 'vitest'
import { CropRepository } from '../crop-repository'
import { CropStep } from '../crop-step'

const KEY = 'immich-keepers.crops'
const FRAME = { centreX: 5, centreY: 5, width: 3, height: 2, tilt: 1 }
const ORIGINAL = { photoId: 'a', albums: [], isFavourite: false, mark: 'none' as const }

const aStep = (photoId: string) =>
  new CropStep(photoId, { kind: 'replacement', original: ORIGINAL }, FRAME)
const readIds = () => [...new CropRepository().read().keys()]

describe('CropRepository', () => {
  const crops = new CropRepository()

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reads back the crops added, but for those removed', () => {
    ;['x', 'y', 'z'].forEach((id) => crops.add(aStep(id)))
    crops.remove('y')

    expect(new CropRepository().read()).toEqual(
      new Map([
        ['x', aStep('x')],
        ['z', aStep('z')],
      ]),
    )
  })

  it('keeps no edit, which Immich has itself', () => {
    crops.add(new CropStep('x', { kind: 'edit', edits: [] }, FRAME))

    expect(readIds()).toEqual([])
  })

  it('keeps the latest 500', () => {
    const stored = Array.from({ length: 500 }, (_, index) => ({
      photoId: `${index}`,
      original: ORIGINAL,
      frame: FRAME,
    }))
    window.localStorage.setItem(KEY, JSON.stringify(stored))

    crops.add(aStep('x'))

    expect(readIds()).toHaveLength(500)
    expect(readIds()[0]).toBe('1')
  })

  it.each([
    ['not JSON', '[{'],
    ['not a list', '{}'],
    ['a list holding null', '[null]'],
    ['a crop with no original', JSON.stringify([{ photoId: 'x', frame: FRAME }])],
    ['a crop with no frame', JSON.stringify([{ photoId: 'x', original: ORIGINAL }])],
  ])('reads none when the entry is %s', (_, text) => {
    window.localStorage.setItem(KEY, text)

    expect(readIds()).toEqual([])
  })

  it('does without when the browser refuses', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('Storage is off')
    })

    crops.add(aStep('x'))

    expect(readIds()).toEqual([])
  })
})
