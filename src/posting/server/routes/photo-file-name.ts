export class PhotoFileName {
  /** Such as 2026-12-lisbon-trams-1.jpg. A header takes Latin letters alone, and a tag may hold any. */
  static build(groupName: string, position: number): string {
    return `${groupName.replace(/[^a-zA-Z0-9_-]/gu, '-')}-${position}.jpg`
  }
}
