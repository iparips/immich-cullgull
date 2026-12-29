import type { NamedAlbum } from '../../../../shared/wire/models/album-summary'
import { TIMELINE_ID } from '../../../../shared/wire/models/timeline'

export type ChosenAlbum = NamedAlbum

export const TIMELINE: ChosenAlbum = { id: TIMELINE_ID, name: 'All photos in the timeline' }
