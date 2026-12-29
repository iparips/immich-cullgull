// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { Hosting } from '../hosting'

describe('Hosting', () => {
  describe('buildFromEnv', () => {
    it('listens on 127.0.0.1 with no extra host when the variable is absent', () => {
      const hosting = Hosting.buildFromEnv({})

      expect([hosting.listenAddress, hosting.extraHosts]).toEqual(['127.0.0.1', []])
    })

    it('listens on 0.0.0.0 with cullgull.localhost as the one extra host when it is 1', () => {
      const hosting = Hosting.buildFromEnv({ CULLGULL_IN_CONTAINER: '1' })

      expect([hosting.listenAddress, hosting.extraHosts]).toEqual([
        '0.0.0.0',
        ['cullgull.localhost'],
      ])
    })
  })

  describe('buildHost', () => {
    it('gives the name alone when in a container', () => {
      const hosting = Hosting.buildFromEnv({ CULLGULL_IN_CONTAINER: '1' })

      expect(hosting.buildHost('posts.test', 2285)).toBe('posts.test')
    })

    it('gives the name and the port when outside a container', () => {
      expect(Hosting.buildFromEnv({}).buildHost('posts.test', 2285)).toBe('posts.test:2285')
    })
  })

  describe('getReachableUrl', () => {
    describe('when outside a container', () => {
      it('gives an address naming localhost back as written', () => {
        const hosting = Hosting.buildFromEnv({})

        expect(hosting.getReachableUrl('http://localhost:2283')).toBe('http://localhost:2283')
      })
    })

    describe('when in a container', () => {
      const hosting = Hosting.buildFromEnv({ CULLGULL_IN_CONTAINER: '1' })

      it.each([
        ['http://localhost:2283', 'http://host.docker.internal:2283'],
        ['https://LOCALHOST/photos/', 'https://host.docker.internal/photos/'],
        ['http://127.0.0.1:2283', 'http://host.docker.internal:2283'],
        ['http://[::1]:2283', 'http://host.docker.internal:2283'],
        ['http://localhost', 'http://host.docker.internal'],
      ])('names the computer host.docker.internal when the address is %s', (url, reachableUrl) => {
        expect(hosting.getReachableUrl(url)).toBe(reachableUrl)
      })

      it.each([
        'http://localhost.example.com',
        'http://immich.test/localhost',
        'http://192.0.2.1:2283',
      ])('gives the address back as written when it is %s', (url) => {
        expect(hosting.getReachableUrl(url)).toBe(url)
      })
    })
  })
})
