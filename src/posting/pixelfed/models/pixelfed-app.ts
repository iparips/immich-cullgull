/** Cullgull, as one server registered it. */
export class PixelfedApp {
  constructor(
    readonly server: string,
    readonly clientId: string,
    readonly secret: string,
    /** False until its server has recognised it, as while it is held for review. */
    readonly wasAccepted = false,
  ) {}

  asAccepted(): PixelfedApp {
    return new PixelfedApp(this.server, this.clientId, this.secret, true)
  }
}
