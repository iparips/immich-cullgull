import type { ReactNode } from 'react'
import type { GroupView } from '../../../wire/models/posts-view'
import { GroupEditor, type GroupEditorProps } from './group-editor'

interface GroupPageProps extends Omit<GroupEditorProps, 'group'> {
  /** Undefined when the last reading of the album did not find it. */
  group: GroupView | undefined
}

/** One group as it will be sent, its text, and what stops it. */
export function GroupPage({ group, ...rest }: GroupPageProps): ReactNode {
  if (group === undefined) {
    return (
      <>
        <p>
          This group has no photo in the album. Its text is kept, and comes back when a photo gets
          its tag again.
        </p>
        <a href="#/groups">All groups</a>
      </>
    )
  }
  return <GroupEditor group={group} {...rest} />
}
