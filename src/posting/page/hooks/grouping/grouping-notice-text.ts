import { Quantity } from '../../quantity'

/** What the notice says of a change that worked. */
export class GroupingNoticeText {
  /** hasOldText says that the tag brought its earlier text back. */
  static describeMade(groupName: string, count: number, hasOldText: boolean): string {
    const made = `${groupName}: ${Quantity.write(count, 'photo')} grouped.`
    return hasOldText ? `${made} Its earlier text is back.` : made
  }

  static describeAdded(groupName: string, count: number): string {
    return `${Quantity.write(count, 'photo')} added to ${groupName}.`
  }

  static describeTakenOut(groupName: string, count: number): string {
    return `${Quantity.write(count, 'photo')} taken out of ${groupName}.`
  }

  static describeUndone(groupName: string, count: number): string {
    return `${Quantity.write(count, 'photo')} taken off ${groupName} again.`
  }
}
