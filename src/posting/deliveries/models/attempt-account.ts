export interface AttemptAccount {
  /** An origin, such as https://pixelfed.example. */
  readonly server: string
  readonly id: string
  readonly username: string
}
