import type { PixelfedError } from '../../pixelfed-error'

export class PostRefused {
  readonly kind = 'refused' as const

  constructor(readonly error: PixelfedError) {}
}
