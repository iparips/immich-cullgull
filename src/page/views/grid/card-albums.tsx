import type { NamedAlbum } from '../../../wire/models/album-summary'
import { AlbumSorter } from '../../hooks/albums/album-sorter'
import { CardLines } from '../../hooks/grid/card/card-lines'
import { TextMeasurer } from '../../hooks/grid/card/text-measurer'
import { type CardRoom, useCardRoom } from '../../hooks/grid/card/use-card-room'

function buildLines(names: readonly string[], { lineCount, width, font }: CardRoom): string[] {
  // One pixel short, since the browser rounds the width it gives.
  const fitsBeside = (name: string) =>
    TextMeasurer.measure(CardLines.buildFirstLine(name), font) <= width - 1
  return CardLines.build(names, lineCount, fitsBeside)
}

/** A photo's other albums, one on each line of its card. Null while they are being read. */
export function CardAlbums({ albums }: { albums: readonly NamedAlbum[] | null }) {
  const { roomRef, room } = useCardRoom()
  const names = AlbumSorter.sortByName(albums ?? []).map(({ name }) => name)
  // Drawn even when empty, since the albums usually arrive after it is measured.
  return (
    <div
      ref={roomRef}
      className="card-albums"
      style={{ lineHeight: `${CardLines.LINE_HEIGHT}px` }}
      title={names.join(', ') || undefined}
    >
      {albums === null && <p>Checking other albums</p>}
      {names.length === 1 && (
        <p className="only-album" style={{ WebkitLineClamp: room.lineCount }}>
          Also in {names[0]}
        </p>
      )}
      {names.length > 1 && buildLines(names, room).map((line, index) => <p key={index}>{line}</p>)}
    </div>
  )
}
