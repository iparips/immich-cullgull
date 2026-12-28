import type { FrameCorner } from '../../hooks/crop/dragging/frame-resizer'
import {
  type FrameCornersPorts,
  useFrameCorners,
} from '../../hooks/crop/dragging/use-frame-corners'

const CORNERS: readonly (FrameCorner & { name: string })[] = [
  { name: 'top-left', x: -1, y: -1 },
  { name: 'top-right', x: 1, y: -1 },
  { name: 'bottom-right', x: 1, y: 1 },
  { name: 'bottom-left', x: -1, y: 1 },
]

/** For the pointer alone. The keyboard zooms and tilts with keys. */
export function FrameCorners(ports: FrameCornersPorts) {
  const { box, isResizing, buildResizeHandlers, tiltHandlers } = useFrameCorners(ports)
  const { width, height, x, y } = box
  const transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`
  return (
    <div
      className={isResizing ? 'frame-corners resizing' : 'frame-corners'}
      style={{ width, height, transform }}
      aria-hidden
    >
      {CORNERS.map(({ name, ...corner }) => (
        <div key={name} className={`frame-corner ${name}`}>
          <div className="tilt-handle" {...tiltHandlers} />
          <div className="resize-handle" {...buildResizeHandlers(corner)} />
        </div>
      ))}
    </div>
  )
}
