import type { TurnView } from '../wire/models/queue-view'

/** Of Harbour fog, opened on time and waiting for nothing. */
export function aTurnView(fields: Partial<TurnView> = {}): TurnView {
  return {
    dueAt: '2027-01-01T17:00:00.000Z',
    openedAt: '2027-01-01T17:00:00.000Z',
    nextTryAt: null,
    waitsFor: null,
    trouble: null,
    troubleSince: null,
    outcome: null,
    postId: 12,
    name: 'Harbour fog',
    endedAt: null,
    ...fields,
  }
}
