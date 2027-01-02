import type { ReactNode } from 'react'
import type { PostsView } from '../../../wire/models/posts-view'
import { QueuePlaces } from '../../queue-places'
import { AlbumBar, type AlbumBarProps } from './album-bar'
import { GroupList } from './group-list'

type StrayTag = PostsView['strayTags'][number]

const NO_ALBUM = 'Choose the album to post from. Photos outside it are never shown here.'

function describeStrays({ tagName, photoCount }: StrayTag, { tagPattern }: PostsView): string {
  const { shape, example } = tagPattern
  const [photos, them] =
    photoCount === 1 ? ['1 photo is', 'it'] : [`${photoCount} photos are`, 'them']
  const problem = `${photos} tagged ${tagName}, which does not fit ${shape}.`
  return `${problem} Tag ${them} like ${example}, then press "Refresh".`
}

/** The album to post from, and the groups in it. */
export function GroupsPage(props: AlbumBarProps): ReactNode {
  const { view } = props
  const { album, groups, strayTags, tagPattern, limitsWarning } = view
  const places = new QueuePlaces(view)
  const openGroups = places.listOpen()
  return (
    <>
      <AlbumBar {...props} />
      {album === null && <p className="quiet">{NO_ALBUM}</p>}
      {limitsWarning !== null && <p className="notice">{limitsWarning}</p>}
      {strayTags.map((stray) => (
        <p key={stray.tagName} className="notice">
          {describeStrays(stray, view)}
        </p>
      ))}
      {album !== null && groups.length === 0 && (
        <p className="quiet">
          No group in this album yet. Make one under <a href="#/ungrouped">Ungrouped</a>
          {`, or tag its photos like ${tagPattern.example} and press "Refresh".`}
        </p>
      )}
      {groups.length > 0 && openGroups.length === 0 && (
        <p>
          Every group is in the Queue.{' '}
          <a className="button main" href="#/queue">
            Open Queue
          </a>
        </p>
      )}
      <GroupList groups={openGroups} places={places} />
    </>
  )
}
