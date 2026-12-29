import { AlbumAddress } from './album-address'

/** The browser's own steps, each holding an address. */
export class BrowserHistory {
  /** Puts right an address that AlbumAddress would write in another way. */
  static readAddress(): AlbumAddress | null {
    const address = AlbumAddress.parse(window.location, window.history.state)
    if (!BrowserHistory.isAt(address)) BrowserHistory.replace(address)
    return address
  }

  static isAt(address: AlbumAddress | null): boolean {
    const { pathname, search } = window.location
    return pathname + search === BrowserHistory.getPath(address)
  }

  static push(address: AlbumAddress | null): void {
    window.history.pushState(address?.getHistoryState(), '', BrowserHistory.getPath(address))
  }

  static replace(address: AlbumAddress | null): void {
    window.history.replaceState(address?.getHistoryState(), '', BrowserHistory.getPath(address))
  }

  private static getPath(address: AlbumAddress | null): string {
    return address?.getPath() ?? '/'
  }
}
