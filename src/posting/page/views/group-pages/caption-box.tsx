import type { ReactNode } from 'react'
import type { PostsApi } from '../../../page-api'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { GroupView } from '../../../wire/models/posts-view'
import type { Posts } from '../../hooks/use-posts'
import { SavedTextBox } from './saved-text-box'

const HTML_WARNING =
  'Pixelfed removes anything that looks like an HTML tag, from a < with no space after it.'

interface CaptionBoxProps {
  api: PostsApi
  posts: Posts
  group: GroupView
  limits: ServerLimits
}

export function CaptionBox({ api, posts, group, limits }: CaptionBoxProps): ReactNode {
  const { postId, caption } = group
  return (
    <div className="caption">
      <label htmlFor="caption">Caption</label>
      <SavedTextBox
        id="caption"
        text={caption}
        limit={limits.maxCharacters}
        unit=" characters"
        onType={(text) => posts.typeCaption(postId, text)}
        saveFn={(text) => api.saveCaption(postId, text)}
      />
      {PostChecker.looksLikeHtml(caption) && <p className="notice">{HTML_WARNING}</p>}
    </div>
  )
}
