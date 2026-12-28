import type { OtherAlbumNames } from '../../../wire/models/other-album-names'

interface AlbumAdd {
  photoIds: readonly string[]
  name: string
}

/** The albums that photos were added to since this one was opened. */
export class AddedAlbums {
  constructor(private readonly adds: readonly AlbumAdd[] = []) {}

  add(photoIds: readonly string[], name: string): AddedAlbums {
    return new AddedAlbums([...this.adds, { photoIds, name }])
  }

  /** Leaves out a name the photo already has. */
  mergeInto(names: OtherAlbumNames): OtherAlbumNames {
    return this.adds.reduce(AddedAlbums.mergeAdd, names)
  }

  private static mergeAdd(names: OtherAlbumNames, { photoIds, name }: AlbumAdd): OtherAlbumNames {
    const unnamedIds = photoIds.filter((id) => !names[id]?.includes(name))
    const nameAfterOthers = (id: string): [string, string[]] => [id, [...(names[id] ?? []), name]]
    const changed = unnamedIds.map(nameAfterOthers)
    return { ...names, ...Object.fromEntries(changed) }
  }
}
