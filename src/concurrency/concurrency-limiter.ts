export class ConcurrencyLimiter {
  private readonly waiting: (() => void)[] = []
  private running = 0

  constructor(private readonly limit: number) {}

  async run<T>(taskFn: () => Promise<T>): Promise<T> {
    await this.waitForTurn()
    try {
      return await taskFn()
    } finally {
      this.passTurnOn()
    }
  }

  private waitForTurn(): Promise<void> {
    if (this.running < this.limit) {
      this.running += 1
      return Promise.resolve()
    }
    return new Promise((resolveFn) => this.waiting.push(resolveFn))
  }

  // The turn goes straight to the next in line, so a newcomer cannot slip in ahead of it.
  private passTurnOn(): void {
    const startNext = this.waiting.shift()
    if (startNext) startNext()
    else this.running -= 1
  }
}
