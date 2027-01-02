// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { ImmichError } from '../../../shared/immich'
import type { SqlDatabase } from '../../store'
import { anAlbum, aQueuedDatabase, aSchedule, type Schedule } from '../../testUtils/a-schedule'
import { aFakePixelfedServer, type FakePixelfedServer } from '../../testUtils/fake-pixelfed-server'

const MINUTE_MS = 60_000
const SEED = 20_270_102
const STEPS = 300
const GROUPS = Array.from({ length: 60 }, (_, index) => `group-${index + 1}`)
const CREATE = 'POST /api/v1/statuses'
const CREATE_URL = 'https://pixelfed.example/api/v1/statuses'
const ROUTES = [
  'GET /api/v1/accounts/verify_credentials',
  'POST /api/v2/media',
  'GET /api/v1/accounts/1/statuses',
  CREATE,
]
const WHO_MADE_IT = `SELECT post_id, scheduled_for FROM upload
  JOIN attempt ON attempt.id = upload.attempt_id WHERE media_id = ?`

/** The same numbers from 0 up to 1 for the same seed. */
function buildRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296
    return state / 4_294_967_296
  }
}

/** One user, one Pixelfed and one database, through whatever the random numbers bring. */
class RandomWorld {
  isStopped = false
  readonly album = anAlbum(...GROUPS)
  readonly server: FakePixelfedServer
  schedule!: Schedule
  private nowMs = Date.parse('2027-01-02T16:00:00.000Z')
  private isPixelfedDown = false
  private latePost: { dueMs: number; init: RequestInit } | null = null
  private readonly publishing: Promise<unknown>[] = []

  constructor(
    private readonly database: SqlDatabase,
    private readonly randomFn: () => number,
  ) {
    this.server = aFakePixelfedServer(() => this.nowMs)
  }

  /** Starts again when it is stopped while it looks for the unknown posts. */
  async start(): Promise<void> {
    this.database.exec('PRAGMA query_only = OFF')
    this.isStopped = false
    const fetchFn: typeof this.server.fetchFn = async (url, init) => {
      if (this.isPixelfedDown) throw new TypeError('The connection closed')
      return this.server.fetchFn(url, init)
    }
    this.schedule = await aSchedule(this.database, fetchFn, () => this.nowMs, this.album)
    await this.schedule.checker.recover()
    if (this.isStopped) await this.start()
  }

  /** Time passes, and every other time something happens too. */
  async takeStep(): Promise<void> {
    const moves = [
      [1, 20],
      [1, 20],
      [60, 600],
      [600, 1500],
      [-180, -1],
    ]
    const [from, to] = this.pick(moves)
    this.moveClock(from, to)
    await this.makeLatePost()
    if (this.randomFn() < 0.5) this.pick([...this.listFaults(), ...this.listUserActions()])()
    await this.schedule.runner.runDue().catch(() => {})
    await Promise.all(this.publishing.splice(0))
    if (this.isStopped) await this.start()
  }

  private listFaults(): (() => unknown)[] {
    return [
      () => this.stopAt(this.pick(ROUTES)),
      () => this.stopAfterPost(),
      () => this.delayPost(),
      () => this.delayPost(),
      () => this.stopAtAlbum(),
      () => this.loseEnd(),
      () => this.server.loseNextAnswer(this.pick(ROUTES)),
      () => this.server.answerNext(this.pick(ROUTES), RandomWorld.breakOff),
      () => this.server.refuseNext(this.pick(ROUTES), this.pick([401, 422, 429, 500]), 'No'),
      () => (this.isPixelfedDown = true),
      () => (this.isPixelfedDown = false),
      () => (this.isPixelfedDown = false),
      () => this.failAlbum(),
    ]
  }

  private listUserActions(): (() => unknown)[] {
    return [
      () => this.schedule.queueSwitch.pause('user'),
      () => this.schedule.queueSwitch.resume(),
      () => this.schedule.queueSwitch.resume(),
      () => this.publishNow(),
      () => this.publishDuringRead(),
      () => this.schedule.queue.remove(this.pickGroup()),
    ]
  }

  /** The group and the posting time of each post on the server. */
  listMade(): { post_id: number; scheduled_for: string | null }[] {
    return this.server.posts.map(
      ({ mediaIds }) =>
        this.database.prepare(WHO_MADE_IT).get(mediaIds[0]) as {
          post_id: number
          scheduled_for: string | null
        },
    )
  }

  private moveClock(from: number, to: number): void {
    this.nowMs += Math.round(from + this.randomFn() * (to - from)) * MINUTE_MS
  }

  private stop(): never {
    this.isStopped = true
    return this.breakDatabase()
  }

  private breakDatabase(): never {
    this.database.exec('PRAGMA query_only = ON')
    throw new TypeError('Stopped')
  }

  private stopAt(route: string): void {
    this.server.answerNext(route, () => this.stop())
  }

  private stopAfterPost(): void {
    this.server.answerNext(CREATE, async ({ init }) => {
      await this.server.fetchFn(CREATE_URL, init)
      return this.stop()
    })
  }

  /** The connection breaks, and the server makes the post up to 9 minutes later. */
  private delayPost(): void {
    this.server.answerNext(CREATE, ({ init }) => {
      const waitMs = Math.ceil(this.randomFn() * 9) * MINUTE_MS
      this.latePost = { dueMs: this.nowMs + waitMs, init }
      return RandomWorld.breakOff()
    })
  }

  private async makeLatePost(): Promise<void> {
    const { latePost, nowMs } = this
    if (latePost === null || latePost.dueMs > nowMs) return
    this.latePost = null
    this.nowMs = latePost.dueMs
    await this.server.fetchFn(CREATE_URL, latePost.init).catch(() => {})
    this.nowMs = nowMs
  }

  private stopAtAlbum(): void {
    this.schedule.readGroupsFn.mockImplementationOnce(() => this.stop())
  }

  /** The end of an attempt cannot be saved, and Cullgull goes on. */
  private loseEnd(): void {
    const { deliveries } = this.schedule
    const { markFailed, markPublished, markUnknown } = deliveries
    const fail = () => {
      Object.assign(deliveries, { markFailed, markPublished, markUnknown })
      throw new Error('Disk full')
    }
    const failTwice = () => {
      Object.assign(deliveries, { markUnknown: fail })
      throw new Error('Disk full')
    }
    Object.assign(deliveries, { markFailed: fail, markPublished: failTwice, markUnknown: fail })
  }

  private failAlbum(): void {
    this.schedule.readGroupsFn.mockRejectedValueOnce(new ImmichError('Immich is down.', null))
  }

  private publishNow(): void {
    const { publisher } = this.schedule
    const publish = async (postId: number) => (await publisher.publish(postId)).finished
    this.publishing.push(publish(this.pickGroup()).catch(() => {}))
  }

  private publishDuringRead(): void {
    this.schedule.readGroupsFn.mockImplementationOnce(async (albumId) => {
      this.publishNow()
      await Promise.resolve()
      return this.schedule.readGroupsFn(albumId)
    })
  }

  /** Mostly the first of the Queue, which the schedule is after too. */
  private pickGroup(): number {
    const [first] = this.schedule.queue.list()
    return first && this.randomFn() < 0.7 ? first.postId : this.pick(GROUPS.map((_, i) => i + 1))
  }

  private pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.randomFn() * items.length)]
  }

  private static breakOff(this: void): never {
    throw new TypeError('The connection closed')
  }
}

const findTwice = (values: readonly (number | string | null)[]) =>
  values.filter((value, index) => value !== null && values.indexOf(value) !== index)

describe('A random run', () => {
  it('gives no group two posts, and no posting time two groups', async () => {
    const world = new RandomWorld(await aQueuedDatabase(anAlbum(...GROUPS)), buildRandom(SEED))
    await world.start()

    await Array.from({ length: STEPS }).reduce<Promise<void>>(async (earlier, _, step) => {
      await earlier
      await world.takeStep()
      const made = world.listMade()
      expect(findTwice(made.map(({ post_id }) => post_id)), `step ${step}`).toEqual([])
      expect(findTwice(made.map(({ scheduled_for }) => scheduled_for)), `step ${step}`).toEqual([])
    }, Promise.resolve())

    const scheduled = world.listMade().filter(({ scheduled_for }) => scheduled_for !== null)
    expect(scheduled.length).toBeGreaterThan(10)
  })
})
