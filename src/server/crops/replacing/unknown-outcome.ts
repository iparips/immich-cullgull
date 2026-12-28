/** The original may or may not be archived, so the new photo has to stay. */
export class UnknownOutcome extends Error {
  constructor() {
    super('Immich did not answer, so check in its archive whether the original is there.')
  }
}
