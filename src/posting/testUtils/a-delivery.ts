import type { Attempt } from '../deliveries/models/attempt'
import type { Delivery } from '../deliveries/models/delivery'
import { NewAttempt } from '../deliveries/models/new-attempt'
import type { NewUpload, Upload } from '../deliveries/models/upload'

export function aNewUpload(fields: Partial<NewUpload> = {}): NewUpload {
  return {
    position: 1,
    assetId: 'photo-1',
    isEdited: false,
    altText: 'A tram',
    mediaId: 'media-1',
    ...fields,
  }
}

export function anUpload(fields: Partial<Upload> = {}): Upload {
  return { ...aNewUpload(), uploadedAt: '2027-01-02T10:00:01.000Z', ...fields }
}

/** Of two photos, and by hand. */
export function aNewAttempt(fields: Partial<NewAttempt> = {}): NewAttempt {
  const { caption = 'Trams at night', photoCount = 2, scheduledFor = null } = fields
  return new NewAttempt(caption, photoCount, scheduledFor)
}

/** Of one photo, with its final request sent. */
export function anAttempt(fields: Partial<Attempt> = {}): Attempt {
  return {
    id: 1,
    account: { server: 'https://pixelfed.example', id: '1', username: 'ada' },
    caption: 'Trams at night',
    photoCount: 1,
    scheduledFor: null,
    startedAt: '2027-01-02T10:00:00.000Z',
    createSentAt: '2027-01-02T10:00:02.000Z',
    uploads: [anUpload()],
    ...fields,
  }
}

/** Unknown, unless given. */
export function aDelivery(fields: Partial<Delivery> = {}): Delivery {
  return {
    postId: 12,
    state: 'unknown',
    idempotencyKey: 'key-1',
    failure: null,
    fault: null,
    doubt: null,
    attempts: [anAttempt()],
    published: null,
    ...fields,
  }
}

/** By its first attempt, which sent photo-1. */
export function aPublishedDelivery(fields: Partial<Delivery> = {}): Delivery {
  const published = {
    link: 'https://pixelfed.example/p/ada/77',
    at: '2027-01-02T10:00:03.000Z',
    attemptId: 1,
  }
  return aDelivery({ state: 'published', published, ...fields })
}
