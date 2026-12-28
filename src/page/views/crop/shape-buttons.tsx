import { CropShape, type FrameOrientation } from '../../../cropping'
import type { ChangeDraftFn } from '../../hooks/crop/crop-actions'
import type { CropDraft } from '../../hooks/crop/crop-draft'
import { ControlSection } from '../sections/control-section'

const ORIENTATIONS: readonly (readonly [FrameOrientation, string])[] = [
  ['landscape', 'Landscape'],
  ['portrait', 'Portrait'],
]

interface ShapeButtonsProps {
  draft: CropDraft
  isDisabled: boolean
  onChoose: (changeDraftFn: ChangeDraftFn) => void
}

export function ShapeButtons({ draft, isDisabled, onChoose }: ShapeButtonsProps) {
  const { shape, isSquare } = draft
  return (
    <ControlSection kind="Frame">
      {ORIENTATIONS.map(([orientation, label]) => (
        <button
          key={orientation}
          aria-pressed={!isSquare && draft.orientation === orientation}
          disabled={isDisabled || isSquare}
          onClick={() => onChoose((shown) => shown.chooseOrientation(orientation))}
        >
          {label}
        </button>
      ))}
      {CropShape.NAMES.map((name) => (
        <button
          key={name}
          aria-pressed={shape?.name === name}
          disabled={isDisabled}
          onClick={() => onChoose((shown) => shown.chooseShape(name))}
        >
          {name}
        </button>
      ))}
    </ControlSection>
  )
}
