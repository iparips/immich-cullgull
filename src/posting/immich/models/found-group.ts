import type { FoundPhoto } from './found-photo'

export class FoundGroup {
  constructor(
    readonly tagId: string,
    readonly tagName: string,
    readonly photos: readonly FoundPhoto[],
    readonly videoCount: number,
  ) {}
}
