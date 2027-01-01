import type { ReactNode } from 'react'
import { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import type { GroupPhotoView } from '../../../wire/models/posts-view'
import { usePhotoFailure } from '../../hooks/use-photo-failure'
import type { Posts } from '../../hooks/use-posts'
import { Quantity } from '../../quantity'
import { SavedTextBox } from './saved-text-box'

interface PhotoCardProps {
  api: PostsApi
  posts: Posts
  postId: number
  photo: GroupPhotoView
  position: number
  limits: ServerLimits
  isSent: boolean
}

/** A photo as it will be sent, with its number and its alt text. */
export function PhotoCard(props: PhotoCardProps): ReactNode {
  const { api, posts, postId, photo, position, limits, isSent } = props
  const { assetId, fileName, altText, preparedKey } = photo
  const { failure, reportError } = usePhotoFailure(api, preparedKey)
  const boxId = `alt-text-${assetId}`
  return (
    <li data-sent={isSent}>
      <div className="picture">
        {failure === null ? (
          <img src={PostsApi.getPhotoUrl(preparedKey)} alt={fileName} onError={reportError} />
        ) : (
          <p>{failure}</p>
        )}
        <span className="position">{position}</span>
      </div>
      <label htmlFor={boxId} className="unseen">{`Alt text of photo ${position}`}</label>
      <SavedTextBox
        id={boxId}
        text={altText}
        limit={limits.maxAltCharacters}
        placeholder="Alt text"
        onType={(text) => posts.typeAltText(postId, assetId, text)}
        saveFn={(text) => api.saveAltText(postId, assetId, text)}
      />
      {!isSent && (
        <p className="unsent">
          {`Will not be sent: the server takes ${Quantity.write(limits.maxPhotos, 'photo')}.`}
        </p>
      )}
    </li>
  )
}
