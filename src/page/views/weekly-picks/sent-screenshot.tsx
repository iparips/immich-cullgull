import { PageApi } from '../../../page-api'
import type { Photo } from '../../../wire/models/photo'
import type { WeeklyPicks } from '../../../wire/models/weekly-picks'
import { ScreenshotCaption } from '../../hooks/weekly-picks/screenshot-caption'
import type { CullSession } from '../../session/cull-session'
import { OtherAlbums } from '../other-albums'

interface SentScreenshotProps {
  session: CullSession
  photo: Photo
  /** Null while it is read, and the caption is left out. */
  weeklyPicks: WeeklyPicks | null
  onPress: () => void
}

export function SentScreenshot({ session, photo, weeklyPicks, onPress }: SentScreenshotProps) {
  const { id, fileName, width, height } = photo
  return (
    <>
      <button className="screenshot" onClick={onPress}>
        <img src={PageApi.getImageUrl(photo, 'preview')} alt={fileName} {...{ width, height }} />
      </button>
      {weeklyPicks && <Caption {...{ session, weeklyPicks }} photoId={id} />}
    </>
  )
}

interface CaptionProps {
  session: CullSession
  weeklyPicks: WeeklyPicks
  photoId: string
}

function Caption({ session, weeklyPicks, photoId }: CaptionProps) {
  const { otherAlbumNames, state } = session
  const { text, isListed } = ScreenshotCaption.build(weeklyPicks, photoId)
  const mark = state.album.getMark(photoId)
  return (
    <div className="screenshot-caption">
      <p className={isListed ? undefined : 'stays'}>{text}</p>
      {isListed && mark === 'picked' && <p className="stays">Picked, so it stays</p>}
      {isListed && mark === 'to-archive' && <p className="stays">Marked to archive, so it stays</p>}
      <OtherAlbums names={otherAlbumNames && (otherAlbumNames[photoId] ?? [])} />
    </div>
  )
}
