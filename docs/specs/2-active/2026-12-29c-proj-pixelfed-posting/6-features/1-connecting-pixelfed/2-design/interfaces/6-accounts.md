---
created: 2026-12-29
updated: 2026-12-29
---

# Interfaces: Accounts

src/posting/accounts/.

```typescript
/** An interface, since ESLint allows a constructor four parameters. */
export interface PixelfedAccount { // models/pixelfed-account.ts
  readonly server: string
  readonly id: string
  readonly username: string
  readonly expiresAt: string
  readonly limits: ServerLimits
}
export class AppRepository { // app-repository.ts
  constructor(private readonly database: SqlDatabase, private readonly cipher: TokenCipher) {}
  /** Null when none is stored, or the key does not open its secret. */
  find(server: string): Promise<PixelfedApp | null> {}
  save(app: PixelfedApp): Promise<void> {}
  /** Throws PostingRefusal when nothing could be sealed. Checked before asking a server for an app. */
  requireKey(): Promise<void> {}
}
export class AccountRepository { // account-repository.ts
  constructor(private readonly database: SqlDatabase, private readonly cipher: TokenCipher) {}
  find(): PixelfedAccount | null {}
  /** Null when there is no account, or the key does not open its token. */
  openSession(): Promise<PixelfedSession | null> {}
  /** Replaces the account stored before. */
  save(account: PixelfedAccount, token: string): Promise<void> {}
}
export class SignInMessages {} // sign-in-messages.ts, the sentences of 3-sign-in.md, not exported from the package
/** In memory, so a restart ends every sign-in under way. */
export class SignInRepository { // sign-in-repository.ts
  constructor(private readonly nowFn: () => number) {}
  /** Forgets the last failure, and returns the new state value. */
  begin(server: string): string {}
  saveApprovalUrl(url: string): void {}
  /** Where the sign-in begun last is approved. Null once it is spent or 10 minutes old. */
  getApprovalUrl(): string | null {}
  /** The server it was begun for, once and within 10 minutes. Null otherwise. */
  take(state: string): string | null {}
  recordFailure(message: string): void {}
  getFailure(): string | null {}
}
export interface PixelfedClients { // account-connector.ts
  registrar: AppRegistrar
  signIn: SignInClient
  accounts: AccountReader
  limits: LimitsReader
}
export class AccountConnector {
  constructor(
    clients: PixelfedClients,
    apps: AppRepository,
    accounts: AccountRepository,
    signIns: SignInRepository,
  ) {}
  /** Leaves the address to approve at in SignInRepository. Throws PostingRefusal or PixelfedError. */
  start(typedServer: string): Promise<void> {}
  /** The connected account, or null after recording why not. */
  finish(query: URLSearchParams): Promise<PixelfedAccount | null> {}
}
export class AccountStatusReader { // account-status-reader.ts
  constructor(accounts: AccountRepository, signIns: SignInRepository, nowFn: () => number) {}
  read(): Promise<ConnectionView> {}
}
```
