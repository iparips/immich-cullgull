import type { Photo } from '../../shared/wire/models/photo'
import { PhotoLook } from './photo-look'

interface SeenPhoto {
  photo: Photo
  look: PhotoLook
}

export class LookGrouper {
  /** Each photo joins the first set in which it looks like every other. One with no look is left out. */
  static group(photos: readonly Photo[]): Photo[][] {
    const sets = photos.reduce<SeenPhoto[][]>((sets, photo) => {
      const look = PhotoLook.build(photo)
      return look ? LookGrouper.add(sets, { photo, look }) : sets
    }, [])
    return sets.map((set) => set.map(({ photo }) => photo))
  }

  private static add(sets: SeenPhoto[][], seen: SeenPhoto): SeenPhoto[][] {
    const alike = sets.find((set) => set.every(({ look }) => look.isLike(seen.look)))
    if (!alike) return [...sets, [seen]]
    return sets.map((set) => (set === alike ? [...set, seen] : set))
  }
}
