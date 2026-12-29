import type { JsonClient } from '../../shared/page-client'
import type { ConnectionView } from '../wire/models/connection-view'

/** The page's own server. Every method throws with the server's message when it refuses. */
export class PostsApi {
  constructor(private readonly client: JsonClient) {}

  readConnection(): Promise<ConnectionView> {
    return this.client.readJson('/api/connection')
  }

  async startSignIn(server: string): Promise<void> {
    await this.client.send('/api/sign-in', { method: 'POST', body: JSON.stringify({ server }) })
  }
}
