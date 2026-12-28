import { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import type { PhotoMark } from '../../../wire/models/photo-mark'
import type { PicksDraft } from '../../hooks/weekly-picks/picks-draft'
import { ScreenshotCaption } from '../../hooks/weekly-picks/screenshot-caption'
import type { CullSession } from '../../session/cull-session'
import { OtherAlbums } from '../other-albums'

export interface DraftProps {
  session: CullSession
  /** Null while the screenshots are read. The captions and the signs in the corner are left out. */
  draft: PicksDraft | null
  onChange: (draft: PicksDraft) => void
}

interface SentScreenshotProps extends DraftProps {
  photo: Photo
  onPress: () => void
}

export function SentScreenshot({ photo, onPress, ...draftProps }: SentScreenshotProps) {
  const { session, draft, onChange } = draftProps
  const { id, fileName, width, height } = photo
  const caption = draft && ScreenshotCaption.build(draft.weeklyPicks, id)
  return (
    <>
      <button className="screenshot" onClick={onPress}>
        <img src={PageApi.getImageUrl(photo, 'preview')} alt={fileName} {...{ width, height }} />
        {caption && <FoundSign isFound={caption.isFound} />}
      </button>
      {draft && caption && <Caption {...{ session, draft, onChange, caption }} photoId={id} />}
    </>
  )
}

/** Hidden from screen readers, since the caption says the same. */
function FoundSign({ isFound }: { isFound: boolean }) {
  return (
    <span className={isFound ? 'found-sign' : 'found-sign missing'} aria-hidden="true">
      {isFound ? '✓' : '✕'}
    </span>
  )
}

interface CaptionProps extends DraftProps {
  draft: PicksDraft
  caption: ScreenshotCaption
  photoId: string
}

function Caption({ session, draft, onChange, caption, photoId }: CaptionProps) {
  const { otherAlbumNames, state } = session
  const { text, isFound } = caption
  const stayReason = findStayReason(state.album.getMark(photoId))
  return (
    <div className="screenshot-caption">
      <div className="marks">
        <button
          title="Take it off this screen, and keep it in the album"
          disabled={session.isMoving}
          onClick={() => onChange(draft.exclude(photoId))}
        >
          Exclude
        </button>
      </div>
      <p className={isFound ? undefined : 'missing'}>{text}</p>
      {stayReason && <p className="stays">{stayReason}</p>}
      <OtherAlbums names={otherAlbumNames && (otherAlbumNames[photoId] ?? [])} />
    </div>
  )
}

function findStayReason(mark: PhotoMark): string | null {
  if (mark === 'picked') return 'Picked, so it stays'
  return mark === 'to-archive' ? 'Marked to archive, so it stays' : null
}
