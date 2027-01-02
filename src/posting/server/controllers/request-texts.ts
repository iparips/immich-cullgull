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

  /** The list of texts in that field. Throws BadRequest when it is not one. */
  static async readList(request: Request, name: string): Promise<readonly string[]> {
    return RequestTexts.readItems(request, name, (item) => typeof item === 'string')
  }

  /** The list of whole numbers in that field. Throws BadRequest when it is not one. */
  static async readNumbers(request: Request, name: string): Promise<readonly number[]> {
    return RequestTexts.readItems(request, name, (item) => Number.isInteger(item))
  }

  private static async readItems<Item>(
    request: Request,
    name: string,
    isItemFn: (item: unknown) => boolean,
  ): Promise<readonly Item[]> {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    const list = body?.[name]
    if (!Array.isArray(list) || !list.every((item) => isItemFn(item))) {
      throw new BadRequest(`The request has no ${name}.`)
    }
    return list as Item[]
  }
}
