import type { PixelfedAccount } from '../accounts/models/pixelfed-account'
import { ServerLimits } from '../pixelfed/models/server-limits'

export function aServerLimits(fields: Partial<ServerLimits> = {}): ServerLimits {
  const { maxCharacters = 500, maxPhotos = 4 } = fields
  const { maxPhotoBytes = 15_000_000, maxAltCharacters = 1000 } = fields
  return new ServerLimits(maxCharacters, maxPhotos, maxPhotoBytes, maxAltCharacters)
}

export function aPixelfedAccount(fields: Partial<PixelfedAccount> = {}): PixelfedAccount {
  return {
    server: 'https://pixelfed.example',
    id: '1',
    username: 'ada',
    expiresAt: '2027-05-01T10:00:00.000Z',
    limits: aServerLimits(),
    ...fields,
  }
}
