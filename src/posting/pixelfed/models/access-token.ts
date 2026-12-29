export class AccessToken {
  constructor(
    readonly token: string,
    /** An ISO time. */
    readonly expiresAt: string,
  ) {}
}
