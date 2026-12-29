import { vi } from 'vitest'
import { PixelfedRequestSender } from '../pixelfed'

/** A sender whose sendJson is a mock, so no request leaves the test. */
export function aFakePixelfed() {
  const sender = new PixelfedRequestSender(vi.fn())
  return { sender, sendJson: vi.spyOn(sender, 'sendJson') }
}
