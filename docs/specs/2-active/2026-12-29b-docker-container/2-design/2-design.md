---
created: 2026-12-29
updated: 2026-12-29
---

# Design: Running in a Container

## Table of Contents

1. [Goal](#goal)
2. [How The Server Knows It Is In A Container](#how-the-server-knows-it-is-in-a-container)
3. [Behaviour Change](#behaviour-change)
4. [Behaviour Sequence](#behaviour-sequence)
5. [Out Of Scope](#out-of-scope)
6. [References](#references)

## Goal

`make start` runs Cullgull in the background, restarts it with Docker, and also serves it at http://cullgull.localhost. It becomes the only way to run it. What `bun start` did is now `bun run dev`, for working on the page.

- [3-interfaces.md](3-interfaces.md) - the one new class, and the lines that change in three files
- [4-container-files.md](4-container-files.md) - the Dockerfile, .dockerignore and compose.yaml, and why each line is there
- [5-docs-text.md](5-docs-text.md) - the new text for the README and the user guide
- [6-unit-tests.md](6-unit-tests.md) - the tests, none of which needs Docker
- [7-decisions.md](7-decisions.md) - D3, which leaves one way to run it, and four assumptions
- [8-tasks.md](8-tasks.md) - the commits, in order, and how to try the container safely

The whole change was built in a throwaway copy of commit e09179c. It passed `bun run verify`, and ran in Docker Desktop on a Mac under its own names and ports. Results in these files come from that copy.

## How The Server Knows It Is In A Container

The Dockerfile sets the environment variable CULLGULL_IN_CONTAINER to 1. Only Hosting (Server, new) reads it, and three answers follow:

| Answer                                    | Under bun run dev | In the container     |
|-------------------------------------------|-----------------|----------------------|
| Address the server listens on             | 127.0.0.1       | 0.0.0.0              |
| Extra name the page answers to            | None            | cullgull.localhost   |
| What localhost in IMMICH_SERVER_URL means | As written      | host.docker.internal |

- The variable sits in the image, not in .env or compose.yaml. The same .env then serves both ways of running.
- ServerConfig.buildFromEnv (Server) swaps the address as it reads it. Everything after it, the start line and ImmichError (Immich) included, sees only the address used.

## Behaviour Change

| Concern                                 | Today                                 | New, in the container only                                        |
|-----------------------------------------|---------------------------------------|-------------------------------------------------------------------|
| Outcome                                 | Runs while a terminal is open         | Runs in the background, and restarts after a crash or with Docker |
| Page addresses                          | localhost and 127.0.0.1, on port 2285 | Those two, and cullgull.localhost with no port                    |
| Listening address                       | 127.0.0.1                             | 0.0.0.0, published by Docker on 127.0.0.1 alone                   |
| Immich at localhost, 127.0.0.1 or [::1] | Used as written                       | Called at host.docker.internal, and any other address as written  |
| Start line                              | Names the Immich address in .env      | Names the Immich address used                                     |
| Missing setting                         | Logs it and exits                     | Logs it, exits, and Docker starts it again until .env is fixed    |

No log point is added or reworded, and no view on the page changes.

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Browser as Browser [Computer]
    participant Docker as Docker Desktop [Computer]
    participant Main as main.ts [Cullgull]
    participant Hosting as Hosting [Server, new]
    participant Config as ServerConfig [Server]
    participant Guard as RequestGuard [Server]
    participant Immich as Immich server [Immich]

    alt Today
        Main->>Config: buildFromEnv
        Config-->>Main: Immich address as written
        Note over Main: listens on 127.0.0.1
        Note over Main,Hosting: under bun run dev, Hosting will give these same answers
        Browser->>Main: GET localhost:2285
        Main->>Guard: findRefusalReason
        Guard-->>Main: null
        Main->>Immich: request to localhost:2283
    else New, in the container
        rect rgba(46, 160, 67, 0.35)
            Docker->>Main: start with CULLGULL_IN_CONTAINER set
        end
        Main->>Config: buildFromEnv
        rect rgba(46, 160, 67, 0.35)
            Config->>Hosting: getReachableUrl
            Hosting-->>Config: address at host.docker.internal
        end
        Config-->>Main: Immich address used
        rect rgba(46, 160, 67, 0.35)
            Main->>Hosting: buildFromEnv
            Hosting-->>Main: listening address and extra name
        end
        Note over Main: listens on 0.0.0.0
        rect rgba(46, 160, 67, 0.35)
            Browser->>Docker: GET cullgull.localhost
            Docker->>Main: same Host, now on port 2285
        end
        Main->>Guard: findRefusalReason
        alt Host is one of the three names
            Guard-->>Main: null
            Main->>Immich: request to host.docker.internal:2283
        else Host is any other name
            Guard-->>Main: reason for refusing
            Main-->>Browser: 403
        end
    end
```

Green: calls the change adds.

## Out Of Scope

A health check, building the image in CI, and finishing requests before stopping. Ctrl-C under `bun run dev` cuts requests off too.

## References

- [Requirements](../1-requirements/1-requirements.md) and [their decisions](../1-requirements/2-decisions.md)
- src/main.ts:36, 107, 113, 122 - reads the settings, builds the guard, sets the listening address, logs the start line
- src/culling/server/server-config.ts:10, 23 - the Env type, and where the Immich address is read
- src/culling/server/request-guard.ts:5-7 - the names the page answers to
- package.json:9, 13 - the pinned Bun version and the bundle command
- README.md:32-37 and docs/user/8-settings-and-saved-data.md:5, 24 - the text that changes
