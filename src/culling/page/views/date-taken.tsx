import type { Photo } from '../../../shared/wire/models/photo'

const FORMAT = new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeStyle: 'medium' })
const UNSURE_HINT = 'The file names no camera, so this may be when it was saved'

/** In the time zone of this computer, to the second, since a burst shares its minute. */
export function DateTaken({ photo }: { photo: Photo }) {
  const { takenAt, hasCameraDetails } = photo
  return (
    <time
      className="date-taken"
      dateTime={takenAt}
      title={hasCameraDetails ? 'Date taken' : UNSURE_HINT}
    >
      {FORMAT.format(new Date(takenAt))}
      {!hasCameraDetails && ' (?)'}
    </time>
  )
}
