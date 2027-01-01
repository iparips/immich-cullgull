import type { ReactNode } from 'react'
import type { Posts } from '../../hooks/use-posts'

interface RefreshButtonProps {
  posts: Posts
  isDisabled?: boolean
}

export function RefreshButton({ posts, isDisabled = false }: RefreshButtonProps): ReactNode {
  return (
    <button disabled={isDisabled || posts.isReading} onClick={posts.refresh}>
      {posts.isReading ? 'Refreshing' : 'Refresh'}
    </button>
  )
}
