import type { NamedAlbum } from '../../../wire/models/album-summary'
import { TIMELINE_ID } from '../../../wire/models/timeline'

export type ChosenAlbum = NamedAlbum

export const TIMELINE: ChosenAlbum = { id: TIMELINE_ID, name: 'All photos in the timeline' }
