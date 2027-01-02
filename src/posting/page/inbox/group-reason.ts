/** Why a group needs the user. */
export class GroupReason {
  constructor(
    readonly text: string,
    /** Whether all that is left is to read what Mistral wrote. */
    readonly isReview: boolean,
  ) {}
}
