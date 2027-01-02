export class RemoteId {
  /** As text, since servers write an ID as a number too. Null when it is neither. */
  static read(value: unknown): string | null {
    if (typeof value === 'number') return String(value)
    return typeof value === 'string' && value !== '' ? value : null
  }
}
