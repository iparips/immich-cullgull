import { type ChangeEvent, useRef } from 'react'

interface Choice<T extends string> {
  value: T
  label: string
}

interface ChoiceSelectProps<T extends string> {
  /** Names it for screen readers, since nothing beside it does. */
  label: string
  value: T
  choices: readonly Choice<T>[]
  onChoose: (value: T) => void
}

/** A dropdown that gives up the focus once the mouse has chosen, or the grid would get no keys. */
export function ChoiceSelect<T extends string>(props: ChoiceSelectProps<T>) {
  const { label, value, choices, onChoose } = props
  const isByMouse = useRef(false)
  const handleChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    onChoose(target.value as T)
    if (isByMouse.current) target.blur()
  }
  return (
    <select
      aria-label={label}
      value={value}
      onPointerDown={() => (isByMouse.current = true)}
      onKeyDown={() => (isByMouse.current = false)}
      onChange={handleChange}
    >
      {choices.map((choice) => (
        <option key={choice.value} value={choice.value}>
          {choice.label}
        </option>
      ))}
    </select>
  )
}
