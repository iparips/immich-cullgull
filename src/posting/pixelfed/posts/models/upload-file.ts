export class UploadFile {
  constructor(
    /** photo-{position}.jpg. The camera's own file name can hold a date, so it is never sent. */
    readonly name: string,
    readonly bytes: Buffer,
    readonly altText: string,
  ) {}
}
