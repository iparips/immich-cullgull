import { BadRequest } from '../../../shared/server'

export class RequestTexts {
  /** The named fields of the JSON body. Throws BadRequest when one is not text. */
  static async read<Name extends string>(
    request: Request,
    ...names: readonly Name[]
  ): Promise<Record<Name, string>> {
    const body = (await request.json().catch(() => null)) as Record<Name, string> | null
    const missing = names.find((name) => typeof body?.[name] !== 'string')
    if (body === null || missing) throw new BadRequest(`The request has no ${missing}.`)
    return body
  }
}
