/** An opened photo, holding its pixels until released. */
export class DecodedPhoto {
  constructor(
    readonly full: HTMLCanvasElement,
    readonly half: HTMLCanvasElement,
  ) {}

  /** Frees the memory at once, rather than when the browser next collects garbage. */
  release(): void {
    this.full.width = 0
    this.full.height = 0
    this.half.width = 0
    this.half.height = 0
  }
}
