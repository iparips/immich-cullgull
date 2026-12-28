import { vi } from 'vitest'
import type { Photo } from '../../wire/models/photo'
import { AssetSearcher } from '../asset-searcher'
import { ImmichRequestSender } from '../immich-request-sender'

/** A sender whose sendJson is a mock, as is sendForm, so no request leaves the test. */
export function aFakeSender() {
  const sender = new ImmichRequestSender('http://immich.test', 'key', vi.fn())
  return { sender, sendJson: vi.spyOn(sender, 'sendJson'), sendForm: vi.spyOn(sender, 'sendForm') }
}

/** A searcher whose findPhotos returns the photos given, until a test says otherwise. */
export function aFakeSearcher(sender: ImmichRequestSender, photos: Photo[]) {
  const searcher = new AssetSearcher(sender)
  return { searcher, findPhotos: vi.spyOn(searcher, 'findPhotos').mockResolvedValue(photos) }
}
