const SIGN_OF_A_CUT = /\s|\.\.\.|…|›/
// A colon before a digit starts a port.
const SCHEME = /^[a-z][a-z\d+.-]*:(?!\d)/i
const WEB_PROTOCOLS = ['http:', 'https:']
const WHOLE_HOST = /\.[^.]+$/

export class WebAddress {
  /** Null when the text cannot be a whole web address. */
  static findFull(text: string): string | null {
    if (SIGN_OF_A_CUT.test(text)) return null
    const address = SCHEME.test(text) ? text : `https://${text}`
    const url = URL.parse(address)
    return url && WebAddress.isWhole(url) ? address : null
  }

  /** An email address reads as a user name before a host. */
  private static isWhole({ protocol, username, hostname }: URL): boolean {
    return WEB_PROTOCOLS.includes(protocol) && username === '' && WHOLE_HOST.test(hostname)
  }
}
