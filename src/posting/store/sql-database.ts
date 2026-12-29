export type SqlValue = string | number | null

export interface SqlStatement {
  all(...values: SqlValue[]): unknown[]
  /** null under bun:sqlite and undefined under node:sqlite when there is no row. */
  get(...values: SqlValue[]): unknown
  run(...values: SqlValue[]): unknown
}

/** What bun:sqlite and node:sqlite share, so that tests run the real SQL in Node. */
export interface SqlDatabase {
  exec(sql: string): unknown
  prepare(sql: string): SqlStatement
}
