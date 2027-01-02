import type { ReactNode } from 'react'
import { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import type { GroupPhotoView } from '../../../wire/models/posts-view'
import { usePhotoFailure } from '../../hooks/use-photo-failure'
import type { Posts } from '../../hooks/use-posts'
import { Quantity } from '../../quantity'
import type { ZonedTimes } from '../../zoned-times'
import { EarlierPosts } from '../history/earlier-posts'
import { SavedTextBox } from './saved-text-box'

interface PhotoCardProps {
  api: PostsApi
  posts: Posts
  postId: number
  photo: GroupPhotoView
  position: number
  /** What the server names the picture's file after. */
  savedPosition: number
  limits: ServerLimits
  isLocked: boolean
  times: ZonedTimes
  isSent: boolean
  isDragged: boolean
  isSelected: boolean
  /** Null while the photos are reordered, or the group is locked. */
  onSelect: ((isShifted: boolean) => void) | null
  /** What to move it by, over the picture. */
  handle: ReactNode
}

/** A photo as it will be sent, with its number and its alt text. */
export function PhotoCard(props: PhotoCardProps): ReactNode {
  const { api, posts, postId, photo, position, limits, isSent, onSelect } = props
  const { assetId, fileName, altText, preparedKey } = photo
  const { failure, reportError } = usePhotoFailure(api, preparedKey)
  const boxId = `alt-text-${assetId}`
  return (
    <li data-asset-id={assetId} data-sent={isSent} data-dragged={props.isDragged}>
      <div className="picture">
        {failure === null ? (
          <img
            src={PostsApi.getPhotoUrl(preparedKey, props.savedPosition)}
            alt={fileName}
            onError={reportError}
          />
        ) : (
          <p>{failure}</p>
        )}
        <span className="position">{position}</span>
        {onSelect && (
          <button
            className="pick"
            aria-label={`Select photo ${position}`}
            aria-pressed={props.isSelected}
            onClick={({ shiftKey }) => onSelect(shiftKey)}
          />
        )}
        {props.handle}
        <EarlierPosts posts={photo.earlierPosts} times={props.times} />
      </div>
      <label htmlFor={boxId} className="unseen">{`Alt text of photo ${position}`}</label>
      <SavedTextBox
        id={boxId}
        text={altText}
        limit={limits.maxAltCharacters}
        placeholder="Alt text"
        isReadOnly={props.isLocked}
        isSuggested={photo.isSuggested}
        onType={(text) => posts.typeAltText(postId, assetId, text)}
        saveFn={(text) => posts.saveText(postId, assetId, text)}
      />
      {!isSent && (
        <p className="unsent">
          {`Will not be sent: the server takes ${Quantity.write(limits.maxPhotos, 'photo')}.`}
        </p>
      )}
    </li>
  )
}
