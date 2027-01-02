import type { TurnView } from '../../../wire/models/queue-view'
import type { ZonedTimes } from '../../zoned-times'

const LATE_MS = 5 * 60_000
const NEXT_GROUP = 'The next group'

/** A sentence around the name of a group, which the page makes a link. */
export interface TurnLine {
  before: string
  /** Empty when the line names no group. */
  name: string
  after: string
  warns: boolean
}

/** What the Queue page says of the latest posting time. */
export class TurnText {
  constructor(private readonly times: ZonedTimes) {}

  /** Null when there is nothing to say. */
  describe(turn: TurnView): TurnLine | null {
    const due = this.times.writeMoment(turn.dueAt)
    switch (turn.outcome) {
      case null:
        return this.describeWait(turn)
      case 'published':
        return this.describePublished(turn, due)
      case 'unsent':
        return TurnText.warnOfAll(this.describeUnsent(turn, due))
      default:
        return TurnText.describeSettled(turn, due)
    }
  }

  /** Of a group that the last posting time did not send. */
  static describeUnsentGroup(turn: TurnView): string {
    return TurnText.join([
      'Not sent yet.',
      TurnText.endTrouble(turn),
      'It goes out at the next posting time.',
    ])
  }

  private describeWait(turn: TurnView): TurnLine | null {
    const { waitsFor, nextTryAt } = turn
    if (waitsFor === null || nextTryAt === null) return null
    const next = this.times.writeMoment(nextTryAt)
    if (waitsFor === 'edit') {
      const text = ` was changed just now. It goes out on ${next}, unless it changes again.`
      return { before: NEXT_GROUP, name: '', after: text, warns: false }
    }
    const after = [
      'has not gone out yet.',
      TurnText.endTrouble(turn),
      `Cullgull tries again on ${next}.`,
    ]
    return TurnText.warn(turn, ` ${TurnText.join(after)}`)
  }

  private describePublished(turn: TurnView, due: string): TurnLine {
    const { dueAt, openedAt, endedAt } = turn
    const isLate = Date.parse(openedAt) - Date.parse(dueAt) > LATE_MS
    return {
      before: isLate ? `Cullgull was not running on ${due}. ` : '',
      name: turn.name ?? NEXT_GROUP,
      after: ` was published on ${this.times.writeMoment(endedAt ?? dueAt)}.`,
      warns: false,
    }
  }

  private describeUnsent(turn: TurnView, due: string): string {
    const { troubleSince } = turn
    return TurnText.join([
      `No group went out on ${due}.`,
      TurnText.endTrouble(turn),
      troubleSince && `This has lasted since ${this.times.writeMoment(troubleSince)}.`,
      'The first group goes out at the next posting time.',
    ])
  }

  private static describeSettled(turn: TurnView, due: string): TurnLine | null {
    const after = ` was published on ${due}. Open it to check.`
    switch (turn.outcome) {
      case 'refused':
        return TurnText.warn(turn, ` was not published on ${due}. Open it to see why.`)
      case 'unknown':
        return { ...TurnText.warn(turn, after), before: 'Cullgull does not know whether ' }
      case 'none':
        return TurnText.warnOfAll(
          `No group went out on ${due}. None of them could. Each says why under Groups.`,
        )
      default:
        return null
    }
  }

  private static warn({ name }: TurnView, after: string): TurnLine {
    return name === null
      ? { before: NEXT_GROUP, name: '', after, warns: true }
      : { before: '', name, after, warns: true }
  }

  private static warnOfAll(text: string): TurnLine {
    return { before: text, name: '', after: '', warns: true }
  }

  /** What Immich's errors say has no full stop. */
  private static endTrouble({ trouble }: TurnView): string | null {
    return trouble === null || trouble.endsWith('.') ? trouble : `${trouble}.`
  }

  private static join(parts: (string | null)[]): string {
    return parts.filter((part) => part !== null && part !== '').join(' ')
  }
}
