/** Cullgull, as one server registered it. */
export class PixelfedApp {
  constructor(
    readonly server: string,
    readonly clientId: string,
    readonly secret: string,
  ) {}
}
