import type { ImportAfterChange } from './import-after-change'

export class GroupChange {
  constructor(
    readonly postId: number,
    readonly outcome: ImportAfterChange,
  ) {}
}
