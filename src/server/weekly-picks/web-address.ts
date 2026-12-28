const SIGN_OF_A_CUT = /\s|\.\.\.|…|›/
// A colon before a digit starts a port.
const SCHEME = /^[a-z][a-z\d+.-]*:(?!\d)/i
const WEB_PROTOCOLS = ['http:', 'https:']

export class WebAddress {
  /** Null when the text cannot be a whole web address. */
  static findFull(text: string): string | null {
    if (SIGN_OF_A_CUT.test(text)) return null
    const address = SCHEME.test(text) ? text : `https://${text}`
    const url = URL.parse(address)
    const isWhole = url && WEB_PROTOCOLS.includes(url.protocol) && url.hostname.includes('.')
    return isWhole ? address : null
  }
}
