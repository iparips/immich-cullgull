import { describe, expect, it } from 'vitest'
import { aCullSession } from '../../../../../testUtils/a-cull-session'
import { TIMELINE_ID } from '../../../../../../shared/wire/models/timeline'
import type { CullSession } from '../../../../session/cull-session'
import { AlbumTicks, type TakenOut } from '../album-ticks'

const HOLIDAY = { id: 'album-1', name: 'Holiday' }
const BEACH = { id: 'album-2', name: 'Beach' }
const PRINTS = { id: 'album-3', name: 'Prints' }

describe('AlbumTicks', () => {
  describe('build', () => {
    // The grid of a session made by aCullSession holds the photos a, b and c.
    const build = (
      fields: Partial<CullSession>,
      takenOut: TakenOut = new Map(),
      photoIds = ['a', 'b'],
      openAlbum = HOLIDAY,
    ) => AlbumTicks.build(aCullSession(fields), openAlbum, photoIds, takenOut)
    const getLabels = ({ rows }: AlbumTicks) => rows.map(({ label }) => label)

    it('lists the open album, then the others from Z to A, with what each holds', () => {
      const ticks = build({ otherAlbums: { a: [BEACH, PRINTS], b: [PRINTS] } })

      const isFree = { isTicked: true, isWaiting: false, takenOutIds: [] }
      expect(ticks.rows).toEqual([
        { ...isFree, album: HOLIDAY, label: 'Holiday', heldIds: ['a', 'b'] },
        { ...isFree, album: PRINTS, label: 'Prints', heldIds: ['a', 'b'] },
        { ...isFree, album: BEACH, label: 'Beach, 1 of 2', heldIds: ['a'] },
      ])
      expect(ticks.fullIds).toEqual(new Set([HOLIDAY.id, PRINTS.id]))
    })

    it('leaves out the timeline', () => {
      const timeline = { id: TIMELINE_ID, name: 'All photos' }

      const ticks = build({ otherAlbums: { a: [BEACH] } }, new Map(), ['a'], timeline)

      expect(getLabels(ticks)).toEqual(['Beach'])
    })

    it('lists the open album alone while the others are not read', () => {
      expect(getLabels(build({ otherAlbums: null }))).toEqual(['Holiday'])
    })

    it('still lists the other albums of photos that have left the grid', () => {
      expect(getLabels(build({ otherAlbums: { x: [BEACH] } }, new Map(), ['x']))).toEqual(['Beach'])
    })

    it('keeps an album unticked here in its place, with what came out of it', () => {
      const takenOut = new Map([[PRINTS.id, { album: PRINTS, photoIds: ['a', 'b'] }]])

      const ticks = build({ otherAlbums: { a: [BEACH] } }, takenOut)

      expect(getLabels(ticks)).toEqual(['Holiday', 'Prints', 'Beach, 1 of 2'])
      expect(ticks.rows[1]).toMatchObject({
        isTicked: false,
        isWaiting: false,
        takenOutIds: ['a', 'b'],
      })
      expect(ticks.fullIds.has(PRINTS.id)).toBe(true)
    })

    it('does not count an album that held one of the two as full once it is unticked', () => {
      const takenOut = new Map([[PRINTS.id, { album: PRINTS, photoIds: ['a'] }]])

      expect(build({}, takenOut).fullIds.has(PRINTS.id)).toBe(false)
    })

    it('has nothing to put back in an album once its photos are back, and counts it as full', () => {
      const takenOut = new Map([[PRINTS.id, { album: PRINTS, photoIds: ['a', 'b'] }]])

      const ticks = build({ otherAlbums: { a: [PRINTS], b: [PRINTS] } }, takenOut)

      expect(ticks.rows[1]).toMatchObject({ isTicked: true, takenOutIds: [] })
      expect(ticks.fullIds.has(PRINTS.id)).toBe(true)
    })

    it('waits on the open album alone while marks are being saved', () => {
      const ticks = build({ otherAlbums: { a: [BEACH] }, hasUnsavedMarks: true })

      expect(ticks.rows.map(({ isWaiting }) => isWaiting)).toEqual([true, false])
    })

    it('waits on an album unticked here when nothing came out', () => {
      const takenOut = new Map([[PRINTS.id, { album: PRINTS, photoIds: [] }]])

      expect(build({}, takenOut).rows[1]).toMatchObject({ isTicked: false, isWaiting: true })
    })

    it('unticks an album that photos are being taken out of, and waits on it', () => {
      const changingAlbums = new Map([[BEACH.id, 'removing']] as const)

      const ticks = build({ otherAlbums: { a: [BEACH] }, changingAlbums })

      expect(ticks.rows[1]).toMatchObject({ isTicked: false, isWaiting: true })
    })

    it('ticks an album that photos are going into, and waits on it, with no count for none', () => {
      const changingAlbums = new Map([[PRINTS.id, 'adding']] as const)
      const takenOut = new Map([[PRINTS.id, { album: PRINTS, photoIds: ['a'] }]])

      const [, prints] = build({ changingAlbums }, takenOut).rows

      expect(prints).toMatchObject({ label: 'Prints', isTicked: true, isWaiting: true })
    })
  })
})
