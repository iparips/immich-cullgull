import type { Quote, WeeklyPick, WeeklyPicks } from '../wire/models/weekly-picks'

export function aPick(fields: Partial<WeeklyPick> = {}): WeeklyPick {
  return {
    name: 'Example Book',
    points: ['a made-up novel'],
    source: null,
    address: null,
    photoIds: ['a'],
    ...fields,
  }
}

export function aQuote(fields: Partial<Quote> = {}): Quote {
  return {
    text: 'A made-up sentence.',
    author: null,
    source: null,
    address: null,
    photoIds: ['b'],
    ...fields,
  }
}

/** Nothing in any list, until a test says otherwise. */
export function someWeeklyPicks(fields: Partial<WeeklyPicks> = {}): WeeklyPicks {
  return { picks: [], quotes: [], nothingFoundIds: [], unusableIds: [], isMerged: true, ...fields }
}
