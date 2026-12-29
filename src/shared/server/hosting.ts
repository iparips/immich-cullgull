export type Env = Record<string, string | undefined>

const LOCALHOST_IN_URL = /^(https?:\/\/)(?:localhost|127\.0\.0\.1|\[::1\])(?=[:/]|$)/i

/** Where the server runs. In a container, localhost is the container and not the computer. */
export class Hosting {
  private constructor(
    readonly listenAddress: string,
    /** Names the page answers to besides localhost and 127.0.0.1. */
    readonly extraHosts: readonly string[],
    /** Null where localhost already means the computer. */
    private readonly computerName: string | null,
  ) {}

  /** In a container when CULLGULL_IN_CONTAINER is 1, which only the Dockerfile sets. */
  static buildFromEnv(env: Env): Hosting {
    if (env.CULLGULL_IN_CONTAINER === '1') {
      return new Hosting('0.0.0.0', ['cullgull.localhost'], 'host.docker.internal')
    }
    return new Hosting('127.0.0.1', [], null)
  }

  /** The Host header a browser sends for this name: bare in a container, where Docker publishes port 80. */
  buildHost(name: string, port: number): string {
    return this.computerName === null ? `${name}:${port}` : name
  }

  /** In a container, an address naming the computer as localhost comes back under the name that reaches it. */
  getReachableUrl(url: string): string {
    if (this.computerName === null) return url
    return url.replace(LOCALHOST_IN_URL, `$1${this.computerName}`)
  }
}
