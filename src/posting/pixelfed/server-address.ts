export class ServerAddress {
  /** The https origin of a typed host or address. Null for http, a username, a path or no dot. */
  static parse(text: string): string | null {
    const trimmed = text.trim()
    const url = URL.parse(trimmed.includes('://') ? trimmed : `https://${trimmed}`)
    if (!url || !ServerAddress.isBareHttps(url)) return null
    return url.hostname.includes('.') ? url.origin : null
  }

  /** What the page and its messages call a server, such as pixelfed.example. */
  static getHost(server: string): string {
    return new URL(server).host
  }

  /** Nothing but a host and a port, which is what an origin holds. */
  private static isBareHttps(url: URL): boolean {
    return url.protocol === 'https:' && url.href === `${url.origin}/`
  }
}
