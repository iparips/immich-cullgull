import type { Photo } from '../../shared/wire/models/photo'
import type { TagPattern } from '../rules'
import { FoundPhotoBuilder } from './found-photo-builder'
import { AlbumGroups } from './models/album-groups'
import { FoundGroup } from './models/found-group'
import type { StrayTag } from './models/stray-tag'
import type { AlbumAsset, TaggedAssets } from './models/tagged-assets'

const isVideo = ({ type }: AlbumAsset) => type === 'VIDEO'
const countLevels = (tagName: string) => tagName.split('/').length

/** Sorts what was found under each tag into groups and strays. */
export class AlbumSorter {
  /** By asset ID, the names of every tag it was found under, in order. */
  private readonly tagNames = new Map<string, string[]>()
  private readonly found: readonly TaggedAssets[]

  constructor(
    found: readonly TaggedAssets[],
    private readonly pattern: TagPattern,
  ) {
    this.found = found.toSorted((a, b) => a.tag.name.localeCompare(b.tag.name))
    this.found.forEach(({ tag, assets }) =>
      assets.forEach(({ id }) => this.tagNames.set(id, [...this.getTagNames(id), tag.name])),
    )
  }

  /** Passes on every photo of the album. */
  sort(photos: readonly Photo[]): AlbumGroups {
    return new AlbumGroups(this.buildGroups(), this.countStrays(), photos)
  }

  private buildGroups(): FoundGroup[] {
    return this.found
      .filter(({ tag, assets }) => this.isGroup(tag.name) && assets.length > 0)
      .map(({ tag, assets }) => {
        const photos = AlbumSorter.orderByTimeTaken(assets.filter((asset) => !isVideo(asset)))
        const found = photos.map((photo) =>
          FoundPhotoBuilder.build(photo, this.findOtherTags(photo.id, tag.name)),
        )
        return new FoundGroup(tag.id, tag.name, found, assets.length - photos.length)
      })
  }

  /** Immich finds a photo under the tags above its own too, so only the deepest of them counts. */
  private findOtherTags(assetId: string, groupTag: string): string[] {
    const others = this.getTagNames(assetId).filter(
      (name) => name !== groupTag && this.pattern.findGroupTag(name) !== null,
    )
    return others.filter((name) => !others.some((other) => other.startsWith(`${name}/`)))
  }

  private countStrays(): StrayTag[] {
    const strayIds = new Set(
      this.found
        .flatMap(({ assets }) => assets)
        .filter((asset) => !isVideo(asset) && !this.isInGroup(asset.id))
        .map(({ id }) => id),
    )
    const countedTags = [...strayIds].map((id) => this.findDeepestTag(id))
    return this.found
      .map(({ tag: { name: tagName } }) => ({
        tagName,
        photoCount: countedTags.filter((name) => name === tagName).length,
      }))
      .filter(({ photoCount }) => photoCount > 0)
  }

  /** Of two as deep, the first by name. */
  private findDeepestTag(assetId: string): string {
    return this.getTagNames(assetId).reduce((deepest, name) =>
      countLevels(name) > countLevels(deepest) ? name : deepest,
    )
  }

  private isInGroup(assetId: string): boolean {
    return this.getTagNames(assetId).some((name) => this.pattern.findGroupTag(name) !== null)
  }

  private isGroup(tagName: string): boolean {
    return this.pattern.findGroupTag(tagName) === tagName
  }

  private getTagNames(assetId: string): string[] {
    return this.tagNames.get(assetId) ?? []
  }

  private static orderByTimeTaken(photos: readonly AlbumAsset[]): AlbumAsset[] {
    return photos.toSorted(
      (a, b) =>
        Date.parse(a.fileCreatedAt) - Date.parse(b.fileCreatedAt) || a.id.localeCompare(b.id),
    )
  }
}
