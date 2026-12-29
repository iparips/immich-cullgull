/** Any website open in the browser can call localhost, so only the page itself is let through. */
export class RequestGuard {
  private readonly ownHosts: readonly string[]

  constructor(port: number, extraHosts: readonly string[] = []) {
    this.ownHosts = [`localhost:${port}`, `127.0.0.1:${port}`, ...extraHosts]
  }

  /** Null means allowed. */
  findRefusalReason(request: Request): string | null {
    const host = request.headers.get('host') ?? ''
    if (!this.ownHosts.includes(host)) return 'This address is not the culling page.'
    if (request.method === 'GET') return null
    const isFromPage = request.headers.get('origin') === `http://${host}`
    return isFromPage ? null : 'Only the culling page itself may make changes.'
  }
}
