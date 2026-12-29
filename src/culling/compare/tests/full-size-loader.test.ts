import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aPhoto } from '../../../shared/testUtils/a-photo'
import type { Photo } from '../../../shared/wire/models/photo'
import type { DecodedPhoto } from '../decoded-photo'
import { FullSizeLoader, type FullSizePorts } from '../full-size-loader'
import type { Size } from '../size'
import { aDecodedPhoto } from './fakes'

const settle = () => new Promise((resolveFn) => setTimeout(resolveFn, 0))
// Each photo is 100 by 100, so 10,000 pixels.
const photosNamed = (...ids: string[]) => ids.map((id) => aPhoto({ id, width: 100, height: 100 }))
const PLENTY = 1_000_000

describe('FullSizeLoader', () => {
  const downloadFn = vi.fn<FullSizePorts['downloadFn']>()
  const decodeFn = vi.fn<FullSizePorts['decodeFn']>()
  const onChange = vi.fn()

  const openLoader = async (photos: Photo[], budget = PLENTY) => {
    const loader = new FullSizeLoader({ downloadFn, decodeFn, onChange }, budget)
    loader.open(photos)
    await settle()
    return loader
  }
  const getOpenedWidths = () => decodeFn.mock.calls.map(([, { width }]) => width)

  beforeEach(() => {
    vi.resetAllMocks()
    downloadFn.mockImplementation((photo) => Promise.resolve(new Blob([photo.id])))
    decodeFn.mockImplementation((_, { width }: Size) => Promise.resolve(aDecodedPhoto(width)))
  })

  describe('open', () => {
    const neverArrives = () => new Promise<Blob>(() => {})

    it('starts every download at once for four photos', async () => {
      downloadFn.mockImplementation(neverArrives)

      await openLoader(photosNamed('a', 'b', 'c', 'd'))

      expect(downloadFn.mock.calls.map(([photo]) => photo.id)).toEqual(['a', 'b', 'c', 'd'])
    })

    it('starts the fifth download when one finishes', async () => {
      const first = Promise.withResolvers<Blob>()
      downloadFn.mockImplementation(neverArrives).mockReturnValueOnce(first.promise)
      await openLoader(photosNamed('a', 'b', 'c', 'd', 'e'))
      expect(downloadFn).toHaveBeenCalledTimes(4)

      first.resolve(new Blob())
      await settle()

      expect(downloadFn).toHaveBeenCalledTimes(5)
    })

    it('opens an arriving file at its allocated size and calls onChange', async () => {
      const file = new Blob(['jpeg'])
      downloadFn.mockResolvedValue(file)

      const loader = await openLoader(photosNamed('a'), 2_500)

      expect(decodeFn.mock.calls).toEqual([[file, { width: 50, height: 50 }]])
      expect(onChange).toHaveBeenCalledOnce()
      expect(loader.getDecoded('a')?.full.width).toBe(50)
    })

    it.each([
      ['download', () => downloadFn.mockRejectedValueOnce(new Error('broken'))],
      ['opening', () => decodeFn.mockRejectedValueOnce(new Error('broken'))],
    ])('downloads a photo again when its first %s fails', async (_, failOnceFn) => {
      failOnceFn()

      const loader = await openLoader(photosNamed('a'))

      expect(downloadFn).toHaveBeenCalledTimes(2)
      expect(loader.getStatus('a')).toBe('ready')
    })

    it('marks a photo that fails twice as failed, and loads the rest', async () => {
      downloadFn.mockImplementation(({ id }) =>
        id === 'a' ? Promise.reject(new Error('broken')) : Promise.resolve(new Blob()),
      )

      const loader = await openLoader(photosNamed('a', 'b'))

      expect(['a', 'b'].map((id) => loader.getStatus(id))).toEqual(['failed', 'ready'])
      expect(downloadFn).toHaveBeenCalledTimes(3)
      expect(onChange).toHaveBeenCalledTimes(2)
    })
  })

  describe('retry', () => {
    it('loads a failed photo, and shows it as loading at once', async () => {
      downloadFn.mockRejectedValue(new Error('broken'))
      const loader = await openLoader(photosNamed('a'))
      downloadFn.mockResolvedValue(new Blob())
      onChange.mockClear()

      loader.retry('a')
      expect(loader.getStatus('a')).toBe('loading')
      expect(onChange).toHaveBeenCalledOnce()

      await settle()
      expect(loader.getStatus('a')).toBe('ready')
    })

    it('leaves alone a photo that has not failed', async () => {
      const loader = await openLoader(photosNamed('a'))

      loader.retry('a')

      expect(downloadFn).toHaveBeenCalledOnce()
    })
  })

  describe('setShown', () => {
    it('releases a hidden photo and keeps its file, so showing it needs no download', async () => {
      const loader = await openLoader(photosNamed('a', 'b'))
      const hidden = loader.getDecoded('b') as DecodedPhoto

      loader.setShown(['a'])
      expect(hidden.full.width).toBe(0)
      expect(loader.getDecoded('b')).toBeNull()

      loader.setShown(['a', 'b'])
      await settle()
      expect(downloadFn).toHaveBeenCalledTimes(2)
      expect(loader.getDecoded('b')?.full.width).toBe(100)
    })

    it('keeps the file unopened when a photo is hidden before it arrives', async () => {
      const arriving = Promise.withResolvers<Blob>()
      downloadFn.mockReturnValue(arriving.promise)
      const loader = await openLoader(photosNamed('a'))

      loader.setShown([])
      arriving.resolve(new Blob())
      await settle()

      expect(decodeFn).not.toHaveBeenCalled()
    })

    it('releases a photo that was hidden while it was opening', async () => {
      const opening = Promise.withResolvers<DecodedPhoto>()
      decodeFn.mockReturnValue(opening.promise)
      const loader = await openLoader(photosNamed('a'))
      const decoded = aDecodedPhoto(100)

      loader.setShown([])
      opening.resolve(decoded)
      await settle()

      expect(decoded.full.width).toBe(0)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('leaves a waiting photo unopened when it is hidden before its turn', async () => {
      const opening = [0, 1].map(() => Promise.withResolvers<DecodedPhoto>())
      opening.forEach(({ promise }) => decodeFn.mockReturnValueOnce(promise))
      const loader = await openLoader(photosNamed('a', 'b', 'c'))

      loader.setShown(['a', 'b'])
      opening.forEach((photo) => photo.resolve(aDecodedPhoto(100)))
      await settle()

      expect(decodeFn).toHaveBeenCalledTimes(2)
    })

    describe('when the photos are over the budget', () => {
      it('opens the remaining photos again, larger, when shares grow by a quarter', async () => {
        const loader = await openLoader(photosNamed('a', 'b', 'c', 'd', 'e'), 12_500)
        const smaller = loader.getDecoded('a') as DecodedPhoto
        decodeFn.mockClear()

        loader.setShown(['a', 'b', 'c'])
        await settle()

        expect(getOpenedWidths()).toEqual([64, 64, 64])
        expect(smaller.full.width).toBe(0)
      })

      it('leaves photos as they are when shares grow by less', async () => {
        const ids = ['a', 'b', 'c', 'd', 'e', 'f']
        const loader = await openLoader(photosNamed(...ids), 15_000)
        decodeFn.mockClear()

        loader.setShown(ids.slice(0, 5))
        await settle()

        expect(decodeFn).not.toHaveBeenCalled()
      })

      it('opens a photo again when its share reaches true size, however little it grew', async () => {
        const loader = await openLoader(photosNamed('a', 'b'), 18_000)
        expect(loader.getStatus('a')).toBe('reduced')

        loader.setShown(['a'])
        await settle()

        expect(loader.getStatus('a')).toBe('ready')
      })

      it('releases photos over their share before opening any, when shares shrink', async () => {
        const loader = await openLoader(photosNamed('a', 'b'), 10_000)
        loader.setShown(['a'])
        await settle()
        const large = loader.getDecoded('a') as DecodedPhoto
        const widthsWhenOpening: number[] = []
        decodeFn.mockImplementation((_, { width }) => {
          widthsWhenOpening.push(large.full.width)
          return Promise.resolve(aDecodedPhoto(width))
        })

        loader.setShown(['a', 'b'])
        await settle()

        expect(widthsWhenOpening).toEqual([0, 0])
        expect(loader.getDecoded('a')?.full.width).toBe(70)
      })
    })
  })

  describe('getStatus', () => {
    it('returns loading when the photo is not yet opened', () => {
      const loader = new FullSizeLoader({ downloadFn, decodeFn, onChange }, PLENTY)

      expect(loader.getStatus('a')).toBe('loading')
    })

    it('returns ready when the photo is opened at its true size', async () => {
      expect((await openLoader(photosNamed('a'))).getStatus('a')).toBe('ready')
    })

    it('returns preview-only when the photo opens narrower than asked', async () => {
      decodeFn.mockResolvedValue(aDecodedPhoto(20))

      expect((await openLoader(photosNamed('a'))).getStatus('a')).toBe('preview-only')
    })

    it('returns failed when the photo cannot be opened', async () => {
      decodeFn.mockRejectedValue(new Error('not an image'))

      expect((await openLoader(photosNamed('a'))).getStatus('a')).toBe('failed')
    })
  })

  describe('close', () => {
    it('aborts running downloads and starts none that were waiting', async () => {
      const arriving = Promise.withResolvers<Blob>()
      downloadFn.mockReturnValue(arriving.promise)
      const loader = await openLoader(photosNamed('a', 'b', 'c', 'd', 'e'))

      loader.close()
      arriving.reject(new DOMException('Aborted', 'AbortError'))
      await settle()

      expect(downloadFn.mock.calls[0][1].aborted).toBe(true)
      expect(downloadFn).toHaveBeenCalledTimes(4)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('releases every open photo', async () => {
      const loader = await openLoader(photosNamed('a', 'b'))
      const opened = ['a', 'b'].map((id) => loader.getDecoded(id) as DecodedPhoto)

      loader.close()

      expect(opened.map(({ full }) => full.width)).toEqual([0, 0])
    })

    it('releases a photo that finishes opening afterwards, and does not call onChange', async () => {
      const opening = Promise.withResolvers<DecodedPhoto>()
      decodeFn.mockReturnValue(opening.promise)
      const loader = await openLoader(photosNamed('a'))
      const decoded = aDecodedPhoto(100)

      loader.close()
      opening.resolve(decoded)
      await settle()

      expect(decoded.full.width).toBe(0)
      expect(onChange).not.toHaveBeenCalled()
    })
  })
})
