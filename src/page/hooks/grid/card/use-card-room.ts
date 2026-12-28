import { type RefObject, useLayoutEffect, useRef, useState } from 'react'
import { CardLines } from './card-lines'

export interface CardRoom {
  /** At least one. */
  lineCount: number
  width: number
  font: string
}

function readRoom(box: HTMLElement): CardRoom {
  return {
    lineCount: Math.max(1, Math.floor(box.clientHeight / CardLines.LINE_HEIGHT)),
    width: box.clientWidth,
    font: getComputedStyle(box).font,
  }
}

/** The same object when nothing changed, so that the card is not drawn again. */
function keepIfSame(old: CardRoom, room: CardRoom): CardRoom {
  const isSame =
    old.lineCount === room.lineCount && old.width === room.width && old.font === room.font
  return isSame ? old : room
}

/** The space that a card has left for its list of albums. */
export function useCardRoom(): { roomRef: RefObject<HTMLDivElement | null>; room: CardRoom } {
  const roomRef = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<CardRoom>({ lineCount: 1, width: 0, font: '' })
  useLayoutEffect(() => {
    const box = roomRef.current
    if (!box) return
    const measure = () => setRoom((old) => keepIfSame(old, readRoom(box)))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  return { roomRef, room }
}
