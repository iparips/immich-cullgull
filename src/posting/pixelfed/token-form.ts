import type { PixelfedApp } from './models/pixelfed-app'

export class TokenForm {
  static build(app: PixelfedApp, callbackUrl: string, code: string): object {
    return {
      grant_type: 'authorization_code',
      client_id: app.clientId,
      client_secret: app.secret,
      redirect_uri: callbackUrl,
      code,
    }
  }
}
