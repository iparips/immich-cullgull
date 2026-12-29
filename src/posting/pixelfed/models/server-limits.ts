export class ServerLimits {
  constructor(
    readonly maxCharacters: number,
    readonly maxPhotos: number,
    readonly maxPhotoBytes: number,
    readonly maxAltCharacters: number,
  ) {}
}
