export class NewPost {
  constructor(
    readonly caption: string,
    readonly mediaIds: readonly string[],
    readonly idempotencyKey: string,
  ) {}
}
