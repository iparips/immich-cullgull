import { type SubmitEvent, useState } from 'react'

interface NewAlbumFormProps {
  initialName: string
  /** Given a trimmed name that is not blank. */
  onCreate: (name: string) => void
}

/** Asks for the name of the album to make. */
export function NewAlbumForm({ initialName, onCreate }: NewAlbumFormProps) {
  const [name, setName] = useState(initialName)
  const trimmedName = name.trim()
  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    if (trimmedName !== '') onCreate(trimmedName)
  }
  return (
    <form onSubmit={handleSubmit}>
      <label>
        Name of the new album
        <input
          autoFocus
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <button disabled={trimmedName === ''}>Create</button>
    </form>
  )
}
