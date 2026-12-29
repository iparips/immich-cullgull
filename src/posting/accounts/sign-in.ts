/** One sign-in under way. */
export class SignIn {
  constructor(
    readonly state: string,
    readonly server: string,
    readonly begunAt: number,
    /** Null until it is saved. */
    readonly approvalUrl: string | null = null,
  ) {}

  withApprovalUrl(url: string): SignIn {
    return new SignIn(this.state, this.server, this.begunAt, url)
  }
}
