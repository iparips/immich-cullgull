export class ContentPhoto {
  constructor(
    readonly assetId: string,
    readonly altText: string,
    /** Names the content of the picture. */
    readonly preparedKey: string,
  ) {}

  hasPictureOf({ assetId, preparedKey }: ContentPhoto): boolean {
    return this.assetId === assetId && this.preparedKey === preparedKey
  }
}
