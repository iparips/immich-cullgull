export class Quantity {
  /** Such as 1 photo, or 1,000 photos. */
  static write(count: number, noun: string): string {
    return `${Quantity.writeNumber(count)} ${count === 1 ? noun : `${noun}s`}`
  }

  static writeNumber(count: number): string {
    return count.toLocaleString('en-AU')
  }
}
