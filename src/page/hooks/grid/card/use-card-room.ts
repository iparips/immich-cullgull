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

function isSameRoom(old: CardRoom, room: CardRoom): boolean {
  return old.lineCount === room.lineCount && old.width === room.width && old.font === room.font
}

/** The space that a card has left for its list of albums. */
export function useCardRoom(): { roomRef: RefObject<HTMLDivElement | null>; room: CardRoom } {
  const roomRef = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<CardRoom>({ lineCount: 1, width: 0, font: '' })
  useLayoutEffect(() => {
    const box = roomRef.current
    if (!box) return
    let shown = readRoom(box)
    setRoom(shown)
    // Sets nothing when nothing changed, since React may draw the card again even for the same object.
    const measure = () => {
      const measured = readRoom(box)
      if (isSameRoom(shown, measured)) return
      shown = measured
      setRoom(measured)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])
  return { roomRef, room }
}
