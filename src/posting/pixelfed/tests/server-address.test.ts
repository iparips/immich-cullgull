// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ServerAddress } from '../server-address'

describe('ServerAddress', () => {
  describe('parse', () => {
    it.each([
      ['pixelfed.example', 'https://pixelfed.example'],
      ['https://Pixelfed.example/', 'https://pixelfed.example'],
      [' pixelfed.example ', 'https://pixelfed.example'],
      ['pixelfed.example:8443', 'https://pixelfed.example:8443'],
      ['http://pixelfed.example', null],
      ['https://user@pixelfed.example', null],
      ['https://pixelfed.example/i/web', null],
      ['pixelfed', null],
      ['', null],
    ])('reads "%s" as %s', (text, server) => {
      expect(ServerAddress.parse(text)).toBe(server)
    })
  })
})
