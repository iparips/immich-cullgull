import { type ReactNode, type SubmitEvent, useState } from 'react'
import { useModal } from '../../../../shared/photo-grid'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { TagPattern } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import type { PublishedPostView } from '../../../wire/models/published-post-view'
import { GroupContents } from '../../group-contents'
import { GroupNameHint } from '../../hooks/grouping/group-name-hint'
import { type GroupNameState, useGroupName } from '../../hooks/grouping/use-group-name'
import type { Grouping } from '../../hooks/grouping/use-grouping'
import { Quantity } from '../../quantity'

interface GroupDialogProps {
  /** Oldest first, and at least one. */
  photos: readonly Photo[]
  groups: readonly GroupView[]
  history: readonly PublishedPostView[]
  pattern: TagPattern
  grouping: Grouping
  onClose: () => void
}

/** Names a group for the photos, or adds them to the one that has its tag. */
export function GroupDialog(props: GroupDialogProps): ReactNode {
  const { photos, groups, history, pattern, grouping, onClose } = props
  const dialogRef = useModal()
  const takenTagNames = [...groups, ...history].map(({ tagName }) => tagName)
  const name = useGroupName(pattern, photos[photos.length - 1].takenAt, takenTagNames)
  const [refusal, setRefusal] = useState<string | null>(null)
  const group = groups.find(({ tagName }) => tagName === name.tagName)
  const published = history.find(({ tagName }) => tagName === name.tagName)
  const isClosed = published !== undefined || (group !== undefined && GroupContents.isLocked(group))
  const hint = new GroupNameHint(pattern, photos.length).describe(name, group, published)
  const heading = `Group ${Quantity.write(photos.length, 'photo')}`
  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    setRefusal(null)
    const assetIds = photos.map(({ id }) => id)
    const sentName = { title: name.title.trim(), slug: name.slug.trim() }
    const change = group
      ? grouping.addPhotos(group, assetIds)
      : grouping.makeGroup(sentName, assetIds)
    void change.then(onClose, (error: Error) => {
      // The user can close the dialog before the answer comes.
      if (dialogRef.current) setRefusal(error.message)
      else grouping.showRefusal(error)
    })
  }
  const mainLabel = group && !isClosed ? `Add to ${GroupContents.getTitle(group)}` : 'Group'
  return (
    <dialog ref={dialogRef} className="group-dialog" aria-label={heading} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <h2>{heading}</h2>
        <NameField label="Title" value={name.title} onType={name.typeTitle} />
        <SlugField name={name} />
        <p data-warns={isClosed || group !== undefined}>{hint}</p>
        {refusal !== null && <p role="alert">{refusal}</p>}
        <div className="buttons">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="main"
            disabled={name.tagName === null || isClosed || grouping.isChanging}
          >
            {grouping.isChanging ? 'Grouping' : mainLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}

function SlugField({ name }: { name: GroupNameState }): ReactNode {
  const placeholder = name.title.trim() === '' ? 'Generated from the title' : undefined
  return (
    <NameField label="Slug" value={name.slug} placeholder={placeholder} onType={name.typeSlug} />
  )
}

interface NameFieldProps {
  label: string
  value: string
  placeholder?: string
  onType: (text: string) => void
}

function NameField({ label, value, placeholder, onType }: NameFieldProps): ReactNode {
  return (
    <label>
      {label}
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={({ target }) => onType(target.value)}
      />
    </label>
  )
}
