---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: Pixelfed Client

src/posting/pixelfed/. No class here saves anything.

```typescript
export class PixelfedSession { // models/pixelfed-session.ts
  constructor(readonly server: string, readonly token: string | null) {}
}
export interface PixelfedCall { // pixelfed-request-sender.ts
  method: 'GET' | 'POST'
  path: string
  body?: object | FormData
  headers?: Record<string, string>
  timeoutMs?: number // 30,000 when left out
}
export class PixelfedRequestSender {
  constructor(private readonly fetchFn: FetchFn) {}
  /** Null when a 2xx answer is not JSON. Throws PixelfedError otherwise than on 2xx. */
  sendJson<T>(session: PixelfedSession, call: PixelfedCall): Promise<T | null> {}
}
export class PixelfedError extends Error { // pixelfed-error.ts
  constructor(
    message: string,
    /** Null when the server did not answer. */
    readonly status: number | null,
    /** The answer's error field when it is one word, such as invalid_client. */
    readonly code: string | null,
    /** error_description, or else message, or else an error field that is a sentence. Cut at 200 characters. */
    readonly serverMessage: string | null,
  ) {}
  static unreachable(server: string): PixelfedError {}
  static notPixelfed(server: string, status = 200): PixelfedError {}
  static redirected(server: string, otherHost: string, status: number): PixelfedError {}
}
/** The server understood the request and said no, in JSON. Any other failure is a plain PixelfedError. */
export class PixelfedRefusal extends PixelfedError { // pixelfed-refusal.ts
  static build(server: string, status: number, answer: RefusalAnswer): PixelfedRefusal {}
}
export class ServerAddress { // server-address.ts
  /** The https origin of a typed host or address. Null for http, a username, a path or no dot. */
  static parse(text: string): string | null {}
  /** What the page and its messages call a server, such as pixelfed.example. */
  static getHost(server: string): string {}
}
export class ServerLimits { // models/server-limits.ts
  constructor(
    readonly maxCharacters: number,
    readonly maxPhotos: number,
    readonly maxPhotoBytes: number,
    readonly maxAltCharacters: number,
  ) {}
}
export class LimitsReader { // limits-reader.ts
  constructor(private readonly sender: PixelfedRequestSender) {}
  /** Throws PixelfedError when a limit is absent or not above zero. */
  readLimits(server: string): Promise<ServerLimits> {}
}
export class PixelfedApp { // models/pixelfed-app.ts
  constructor(readonly server: string, readonly clientId: string, readonly secret: string) {}
}
export class AppRegistrar { // app-registrar.ts
  constructor(private readonly sender: PixelfedRequestSender, private readonly callbackUrl: string) {}
  register(server: string): Promise<PixelfedApp> {}
  /** The error when the server answers invalid_client. Null when it knows the app. */
  findRefusal(app: PixelfedApp): Promise<PixelfedError | null> {}
}
export class AccessToken { // models/access-token.ts
  constructor(readonly token: string, readonly expiresAt: string) {}
}
export class SignInClient { // sign-in-client.ts
  constructor(sender: PixelfedRequestSender, callbackUrl: string, nowFn: () => number) {}
  buildAuthorizeUrl(app: PixelfedApp, state: string): string {}
  exchangeCode(app: PixelfedApp, code: string): Promise<AccessToken> {}
}
export interface PixelfedProfile { id: string; username: string } // account-reader.ts
export class AccountReader {
  constructor(private readonly sender: PixelfedRequestSender) {}
  readProfile(session: PixelfedSession): Promise<PixelfedProfile> {}
}
```

AccountConnector (Posting, new) quotes only a PixelfedRefusal (Posting, new) in its own sentence. A server that is unreachable, redirects or is not Pixelfed's has a message that already says so.

Pixelfed words a refusal in one of three fields. Its sign-in answers use error_description, a closed registration puts a sentence in error, and most others use message.

AppRegistrar.findRefusal and SignInClient.exchangeCode (Posting, new) send the same form:

```typescript
export class TokenForm { // token-form.ts, not exported from the package
  static build(app: PixelfedApp, callbackUrl: string, code: string): object {}
}
```
