import type { PhotoMark } from '../../wire/models/photo-mark'
import { BadRequest } from '../../../shared/server'

const MARKS: readonly PhotoMark[] = ['picked', 'culled', 'none']

export class RequestMarks {
  static check(mark: unknown): PhotoMark {
    const known = MARKS.find((candidate) => candidate === mark)
    if (!known) throw new BadRequest('The mark in the request is not valid.')
    return known
  }
}
