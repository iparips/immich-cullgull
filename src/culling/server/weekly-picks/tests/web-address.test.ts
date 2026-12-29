// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { WebAddress } from '../web-address'

describe('WebAddress', () => {
  describe('findFull', () => {
    it.each([
      ['an address with a path', 'https://example.org/books/lighthouse'],
      ['the address of a site alone', 'http://example.org'],
    ])('returns %s as it is', (_, address) => {
      expect(WebAddress.findFull(address)).toBe(address)
    })

    it.each(['example.org/books', 'example.org:8080/books'])(
      'puts https:// before %s, which has no scheme',
      (address) => {
        expect(WebAddress.findFull(address)).toBe(`https://${address}`)
      },
    )

    it.each([
      ['an empty text', ''],
      ['white space inside', 'https://example.org/a book'],
      ['three dots', 'https://example.org/boo...'],
      ['an ellipsis', 'https://example.org/boo…'],
      ['an arrow', 'example.org›books'],
      ['a scheme of another kind', 'ftp://example.org/books'],
      ['a scheme with no slashes', 'mailto:someone@example.org'],
      ['a host with no dot', 'https://localhost/books'],
      ['a host cut short after a dot', 'https://books.example.'],
      ['an email address', 'someone@example.org'],
    ])('returns null for %s', (_, text) => {
      expect(WebAddress.findFull(text)).toBeNull()
    })
  })
})
