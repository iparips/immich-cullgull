import type { ReactNode } from 'react'
import type { ServerLimits } from '../../../pixelfed/models/server-limits'
import { PostChecker } from '../../../rules'
import type { MistralView } from '../../../wire/models/mistral-view'
import type { GroupView } from '../../../wire/models/posts-view'
import type { Posts } from '../../hooks/use-posts'
import { SuggestionRow } from '../suggesting/suggestion-row'
import { SavedTextBox } from './saved-text-box'

const HTML_WARNING =
  'Pixelfed removes anything that looks like an HTML tag, from a < with no space after it.'

const TO_REVIEW = 'Suggested by Mistral. Not reviewed yet.'

interface CaptionBoxProps {
  posts: Posts
  group: GroupView
  limits: ServerLimits
  isLocked: boolean
  isReordering: boolean
  mistral: MistralView
  isQueued: boolean
}

export function CaptionBox(props: CaptionBoxProps): ReactNode {
  const { posts, group, limits, isLocked, isReordering, mistral, isQueued } = props
  const { postId, caption, suggestion, photos } = group
  return (
    <div className="caption">
      <div className="caption-heading">
        <label htmlFor="caption">Caption</label>
        {suggestion?.isToReview && <span className="to-review">{TO_REVIEW}</span>}
        <SuggestionRow
          {...{ posts, group, isQueued }}
          hasKey={mistral.hasKey}
          isDisabled={isLocked || isReordering || photos.length === 0}
        />
      </div>
      <SavedTextBox
        id="caption"
        text={caption}
        limit={limits.maxCharacters}
        unit=" characters"
        isReadOnly={isLocked}
        isSuggested={suggestion?.isCaptionSuggested ?? false}
        onType={(text) => posts.typeCaption(postId, text)}
        saveFn={(text) => posts.saveText(postId, null, text)}
      />
      {PostChecker.looksLikeHtml(caption) && <p className="notice">{HTML_WARNING}</p>}
    </div>
  )
}
