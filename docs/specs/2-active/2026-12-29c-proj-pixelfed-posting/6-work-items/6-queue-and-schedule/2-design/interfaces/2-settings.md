---
created: 2027-01-02
updated: 2027-01-02
---

# Interfaces: Settings

New in src/posting/settings/. The other work item of this round also adds to this package. Where it exists already, these join it.

```typescript
// models/posting-times.ts
export class PostingTimes {
  constructor(
    /** 0 for Sunday to 6, ascending, each once. Empty when no day is chosen. */
    readonly weekdays: readonly number[],
    /** Such as 18:00. */
    readonly clockTime: string,
    /** Such as Europe/Paris. */
    readonly timeZone: string,
  ) {}
}
```

```typescript
// posting-times-reader.ts: what the page sent, checked.
export class PostingTimesReader {
  /** Sorts the weekdays. Throws BadRequest for a day, a time or a zone that does not exist. */
  static read(body: unknown): PostingTimes {}
}
```

```typescript
// posting-times-repository.ts
export class PostingTimesRepository {
  constructor(private readonly database: SqlDatabase) {}
  /** Null until they are saved for the first time. */
  find(): PostingTimes | null {}
  save(times: PostingTimes): void {}
}
```

```typescript
// zone-clock.ts: what the clocks of a time zone show.
export class ZoneClock {
  constructor(timeZone: string) {}
  /** What the zone's clocks show then, as if it were UTC. */
  readWallMs(ms: number): number {}
  /** The first moment when they show it. The moment of the jump for a time that is skipped. */
  findMoment(wallMs: number): number {}
}
```

```typescript
// posting-calendar.ts: the posting times as moments.
export class PostingCalendar {
  /** Null for none saved. */
  constructor(private readonly times: PostingTimes | null) {}
  /** The first one later than that. Null when no day is chosen. */
  findNext(afterMs: number): number | null {}
  /** In order. Empty when no day is chosen. */
  listNext(afterMs: number, count: number): number[] {}
}
```
