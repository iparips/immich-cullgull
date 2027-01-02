/** Mistral answered, but with no text to keep. */
export class UnusableAnswer extends Error {
  constructor() {
    super('Mistral gave no text that can be used.')
    this.name = 'UnusableAnswer'
  }
}
