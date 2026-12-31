---
created: 2026-12-29
updated: 2026-12-29
---

# Design: The Posts Page and Its Account

## Table of Contents

1. [Goal](#goal)
2. [One Port, Two Names](#one-port-two-names)
3. [Where Things Are Kept](#where-things-are-kept)
4. [What Shared Gains](#what-shared-gains)
5. [Behaviour Change](#behaviour-change)
6. [Signing In](#signing-in)
7. [Logging](#logging)
8. [Out Of Scope](#out-of-scope)

## Goal

http://posts.cullgull.localhost opens a new page that connects one Pixelfed account and shows its username, server and expiry day. The groups and the Publish button follow in the next two sub-specs.

- [3-sign-in.md](3-sign-in.md) - the sign-in as a sequence, and what each failure says
- [interfaces](interfaces/1-index.md) - every class, type and changed signature
- [unit-tests](unit-tests/1-index.md) - the test plan
- [4-container-and-docs.md](4-container-and-docs.md) - the key file, the build files and the text of the docs
- [5-tasks.md](5-tasks.md) - the commits, in order, and the source lines each touches
- [6-decisions.md](6-decisions.md) - assumptions only
- [wireframes](wireframes/1-index.md) - the page before and after connecting

## One Port, Two Names

Bun keeps its one server on port 2285. src/main.ts reads the Host header of each request before anything else does:

- Host is the Posts page's own name: PostingServer (Posting, new) answers.
- Any other Host: PageServer (Culling) answers, as now. Its RequestGuard refuses names that are not its own.

| How Cullgull runs | The Posts page's name         |
|-------------------|-------------------------------|
| In the container  | posts.cullgull.localhost      |
| bun run dev       | posts.cullgull.localhost:2285 |

- Neither side holds the other's name, so neither can serve the other's page or requests.
- The two names are two origins. The browser therefore keeps their saved data apart, and refuses one page's script the other's answers.
- Each page is bundled to a folder of its own, dist/culling and dist/posting. One shared dist folder would let each name serve the other's files.
- Without POSTING_IMMICH_API_KEY, main.ts builds no PostingServer. The Posts name then reaches the culling guard, which refuses it.
- If the Posts page cannot start, say because its database is damaged, main.ts logs that and culling runs alone.

## Where Things Are Kept

| What            | Where                        | Why there                                                             |
|-----------------|------------------------------|-----------------------------------------------------------------------|
| Database        | state/posting/posting.sqlite | state is already mounted and ignored by git, so it outlasts a rebuild |
| Encryption key  | secrets/posting.key          | Outside state, so a copy of state alone opens nothing                 |
| Prepared photos | state/posting/prepared/      | Added by the second sub-spec. Can be deleted and made again           |

- The database is SQLite through bun:sqlite, which Bun includes. It uses a rollback journal and full syncs. The faster write-ahead log needs memory shared between processes, which Docker's mounted folders do not promise.
- compose.yaml mounts the secrets folder, read only, rather than the key file. Docker refuses to start a container when a mounted file is missing, which would stop culling too.
- Tokens are sealed with AES-256-GCM. Each sealed value is tied to its purpose and server, so one cannot be pasted over another.

## What Shared Gains

| Moves or appears    | From                                                                                    | Used by both because                                                                   |
|---------------------|-----------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------|
| RequestGuard        | src/culling/server                                                                      | Each page checks Host and Origin                                                       |
| Hosting and its Env | src/culling/server                                                                      | Both reach the same Immich, from the same container                                    |
| BadRequest          | src/culling/server/routes                                                               | Both answer 400 to a malformed request                                                 |
| JsonClient (new)    | The private methods of PageApi (Culling)                                                | Both pages call their server the same way. Copying them fails fallow's duplicate check |
| base.css (new)      | The top of the culling page's styles.css, but for its two rules on culls and favourites | Both pages have the same colours, buttons and links                                    |

RequestGuard now takes its hosts and its page's name, since both were the culling page's. Nothing else about it changes.

## Behaviour Change

| Concern              | Today                          | New                                                    |
|----------------------|--------------------------------|--------------------------------------------------------|
| Posts name, no key   | Refused by the culling page    | The same                                               |
| Posts name, with key | Refused by the culling page    | Opens the Posts page                                   |
| Culling page         | Answers to its own names       | The same                                               |
| Files written        | state/*.txt                    | Also state/posting/posting.sqlite, once the key is set |
| make start           | Builds and starts              | First creates secrets/posting.key when it is missing   |
| Requests leave for   | Immich, and Mistral when asked | Also the Pixelfed server the user types                |

## Signing In

[3-sign-in.md](3-sign-in.md) has the sequence. Three points shape it:

- The state value is 32 random bytes, kept in memory for 10 minutes and spent on first use. Only a request from the Posts page can create one, so a return the user did not start is refused.
- A Pixelfed server that holds Cullgull for review gives the same answer to registration as one that does not. Cullgull therefore tests its registration with a made-up code before sending the user away.
- A registration is kept per server and used again. When an administrator approves a held one, pressing "Connect" again works.

## Logging

| Priority | Point                 | Level | Message shape                                          |
|----------|-----------------------|-------|--------------------------------------------------------|
| 1        | main.ts, start failed | ERROR | Posts page did not start: {error name}                 |
| 1        | PostingServer.handle  | ERROR | Pixelfed call failed: {method} {path}, status {status} |
| 1        | PostingServer.handle  | ERROR | Immich call failed: {method} {path}, status {status}   |
| 1        | PostingServer.handle  | ERROR | Unexpected error: {method} {path}, {error name}        |
| 2        | PostingServer.handle  | WARN  | Refused: {method} {path}, status {status}              |
| 2        | ConnectionRoutes      | INFO  | Pixelfed connected: account {account ID}               |
| 2        | main.ts, start        | INFO  | Posts page at http://{name}                            |

The path is that of Cullgull's own request, without its query, which can hold a sign-in code. The words a server sent never reach the log.

## Out Of Scope

- Disconnecting an account. Connecting again replaces it.
- Renewing access with Pixelfed's refresh token.
- PKCE. The app's secret already ties a sign-in code to Cullgull.

[Requirements](../../../2-requirements/1-requirements.md) and [Pixelfed facts](../../../4-architecture/2-pixelfed-facts.md) are the source of all of this.
