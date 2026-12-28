import { MOST_TILT } from '../../hooks/crop/crop-draft'
import { ControlSection } from '../sections/control-section'

interface TiltSliderProps {
  tilt: number
  isDisabled: boolean
  onTilt: (tilt: number) => void
}

export function TiltSlider({ tilt, isDisabled, onTilt }: TiltSliderProps) {
  return (
    <ControlSection kind="Tilt">
      <input
        type="range"
        aria-label="Tilt"
        min={-MOST_TILT}
        max={MOST_TILT}
        step={0.1}
        value={tilt}
        disabled={isDisabled}
        onChange={({ target }) => onTilt(Number(target.value))}
      />
      <output>{tilt.toFixed(1)}°</output>
    </ControlSection>
  )
}
