import type { PixelfedError } from '../../pixelfed'

export class RefreshOutcome {
  constructor(
    readonly groupCount: number,
    readonly photoCount: number,
    /** Null when the limits were read, or there is no account to read them for. */
    readonly limitsError: PixelfedError | null,
  ) {}
}
