import { rm } from 'node:fs/promises'
import {
  AccountReader,
  AppRegistrar,
  LimitsReader,
  PixelfedRefusal,
  SignInClient,
} from '../../pixelfed'
import { TokenCipher } from '../../secrets'
import { aKeyFile } from '../../testUtils/a-key-file'
import { aFakePixelfed } from '../../testUtils/fake-pixelfed'
import { openTestDatabase } from '../../testUtils/open-test-database'
import { AccountConnector } from '../account-connector'
import { AccountRepository } from '../account-repository'
import { AppRepository } from '../app-repository'
import { SignInRepository } from '../sign-in-repository'

export const SERVER = 'https://pixelfed.example'
const CALLBACK_URL = 'http://posts.test/pixelfed/callback'
const nowFn = () => Date.parse('2026-05-01T10:00:00.000Z')

/** What each path answers with. An error is thrown, and a list is answered in turn. */
export type Answers = Record<string, unknown>

export const APP_ANSWER = { client_id: '7', client_secret: 'a-secret' }
/** Refuses the made-up code of the test, and so knows the app. */
export const KNOWN_APP = PixelfedRefusal.build(SERVER, 400, { error: 'invalid_grant' })
export const UNKNOWN_APP = PixelfedRefusal.build(SERVER, 401, {
  error: 'invalid_client',
  error_description: 'Client authentication failed',
})

function buildFakePixelfed(answers: Answers) {
  const { sender, sendJson } = aFakePixelfed()
  sendJson.mockImplementation((_, { path }) => {
    const answer = Array.isArray(answers[path]) ? (answers[path].shift() as unknown) : answers[path]
    return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer)
  })
  return { sender, sendJson }
}

/** A connector on a new database and key, whose Pixelfed server gives the answers. */
export async function aConnector(answers: Answers) {
  const { sender, sendJson } = buildFakePixelfed(answers)
  const keyFile = await aKeyFile()
  const database = openTestDatabase()
  const cipher = new TokenCipher(keyFile)
  const apps = new AppRepository(database, cipher)
  const accounts = new AccountRepository(database, cipher)
  const signIns = new SignInRepository(nowFn)
  const clients = {
    registrar: new AppRegistrar(sender, CALLBACK_URL),
    signIn: new SignInClient(sender, CALLBACK_URL, nowFn),
    accounts: new AccountReader(sender),
    limits: new LimitsReader(sender),
  }
  const connector = new AccountConnector(clients, apps, accounts, signIns)
  const listPaths = () => sendJson.mock.calls.map(([, { path }]) => path)
  const deleteKey = () => rm(keyFile)
  return { connector, apps, accounts, signIns, listPaths, deleteKey }
}
