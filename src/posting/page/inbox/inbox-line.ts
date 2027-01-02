export interface InboxStep {
  label: string
  /** Null for the line that connects again. */
  href: string | null
}

/** One thing that needs the user, with what to do about it. */
export class InboxLine {
  constructor(
    readonly title: string,
    /** Null when the title says it all. */
    readonly reason: string | null,
    readonly step: InboxStep,
    readonly pictureKey: string | null = null,
  ) {}
}
