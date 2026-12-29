const WAIT_MS = 500

export class Poller {
  constructor(private readonly limitMs: number) {}

  /** Reads every 500 ms. Returns the last value read, done or not. */
  poll<T>(readFn: () => Promise<T>, isDoneFn: (value: T) => boolean): Promise<T> {
    return this.pollUntil(Date.now() + this.limitMs, readFn, isDoneFn)
  }

  private async pollUntil<T>(
    endMs: number,
    readFn: () => Promise<T>,
    isDoneFn: (value: T) => boolean,
  ): Promise<T> {
    const value = await readFn()
    if (isDoneFn(value) || Date.now() >= endMs) return value
    await new Promise((resolveFn) => setTimeout(resolveFn, WAIT_MS))
    return this.pollUntil(endMs, readFn, isDoneFn)
  }
}
