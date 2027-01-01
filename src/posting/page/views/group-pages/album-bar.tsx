import { type ReactNode, useState } from 'react'
import type { PostsApi } from '../../../page-api'
import type { PostsView } from '../../../wire/models/posts-view'
import { useAlbums } from '../../hooks/use-albums'
import type { Posts } from '../../hooks/use-posts'
import type { ZonedTimes } from '../../zoned-times'
import { RefreshButton } from './refresh-button'

export interface AlbumBarProps {
  api: PostsApi
  posts: Posts
  view: PostsView
  times: ZonedTimes
}

/** The album box, "Refresh" and the time of the last read. */
export function AlbumBar({ api, posts, view, times }: AlbumBarProps): ReactNode {
  const { albums, failure } = useAlbums(api)
  const [pickedId, setPickedId] = useState('')
  const { album, readAt } = view
  // The chosen one stays in the box when Immich does not list it.
  const isListed = album === null || albums.some(({ id }) => id === album.id)
  const choices = isListed ? albums : [album, ...albums]
  const choose = (albumId: string) => {
    const picked = choices.find(({ id }) => id === albumId)
    setPickedId(albumId)
    if (picked) posts.chooseAlbum(picked)
  }
  const shownId = posts.isReading && pickedId !== '' ? pickedId : (album?.id ?? '')
  return (
    <div className="album">
      <label htmlFor="album">Album</label>
      <select
        id="album"
        value={shownId}
        disabled={posts.isReading}
        onChange={(event) => choose(event.target.value)}
      >
        {album === null && (
          <option value="" disabled>
            Choose an album
          </option>
        )}
        {choices.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <RefreshButton posts={posts} isDisabled={album === null} />
      {failure !== null && <p role="alert">{failure}</p>}
      {readAt !== null && (
        <p className="quiet">{`Read from Immich on ${times.writeMoment(readAt)}`}</p>
      )}
    </div>
  )
}
