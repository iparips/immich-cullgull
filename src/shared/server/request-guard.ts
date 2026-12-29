/** Any website open in the browser can call localhost, so only the page itself is let through. */
export class RequestGuard {
  constructor(
    private readonly ownHosts: readonly string[],
    private readonly pageName: string,
  ) {}

  /** Null means allowed. */
  findRefusalReason(request: Request): string | null {
    const host = request.headers.get('host') ?? ''
    if (!this.ownHosts.includes(host)) return `This address is not ${this.pageName}.`
    if (request.method === 'GET') return null
    const isFromPage = request.headers.get('origin') === `http://${host}`
    return isFromPage ? null : `Only ${this.pageName} itself may make changes.`
  }
}
