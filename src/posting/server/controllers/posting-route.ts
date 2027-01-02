export interface PostingRoute {
  method: string
  path: RegExp
  /** params are the path's captured groups. */
  answerFn: (request: Request, params: readonly string[]) => Promise<Response>
}
