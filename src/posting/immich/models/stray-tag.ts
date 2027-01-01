/** A tag that does not fit the shape, and how many of the album's photos are in no group because of it. */
export interface StrayTag {
  readonly tagName: string
  readonly photoCount: number
}
