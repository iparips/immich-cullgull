/** Is told after each reading of the album, once all of it is saved. */
export interface ImportListener {
  handleImported(): void
}
