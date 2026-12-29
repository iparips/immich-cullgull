/** Whom a request to a server is sent as. */
export class PixelfedSession {
  constructor(
    readonly server: string,
    /** Null before anyone has signed in. */
    readonly token: string | null,
  ) {}
}
