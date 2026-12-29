---
created: 2026-12-29
updated: 2026-12-29
---

# Build Test Coverage

Coverage is complete for the classes below: every scenario in the test plan has a test, and every new branch is reached. src/main.ts has no test, as the test plan says.

[y] marks a branch covered directly, [n] one not covered, and [i] one covered only through another class. A method with no Gaps line has none.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Main["main.ts [Cullgull]<br/>Responsibility: start the server"]
    Hosting["Hosting [Server, new]<br/>buildFromEnv, getReachableUrl<br/>Responsibility: hold what differs in a container"]
    Config["ServerConfig.buildFromEnv [Server]<br/>Responsibility: read and check the settings"]
    Guard["RequestGuard.constructor [Server]<br/>Responsibility: refuse requests from other websites"]

    Main --> Hosting
    Main --> Config
    Main --> Guard
    Config --> Hosting
```

Arrows: uses-relationship (client to supplier).

## Hosting (Server, new)

### Hosting.buildFromEnv

```text
buildFromEnv(env)
  [y] if CULLGULL_IN_CONTAINER is 1: 0.0.0.0, cullgull.localhost, host.docker.internal
  [y] else: 127.0.0.1, no extra host, no other name
```

Unit tests, in hosting.test.ts:

- listens on 127.0.0.1 with no extra host when the variable is absent
- listens on 0.0.0.0 with cullgull.localhost as the one extra host when it is 1

The computer's other name is private, so the tests of Hosting.getReachableUrl check it.

### Hosting.getReachableUrl

```text
getReachableUrl(url)
  [y] if localhost already means the computer: return url
  [y] if the host is localhost, 127.0.0.1 or [::1]: swap in host.docker.internal
  [y] else: return url as written
```

Unit tests, in hosting.test.ts:

- gives an address naming localhost back as written, outside a container
- names the computer host.docker.internal, for five addresses that vary the scheme, letter case, name, port and path
- gives the address back as written, for a longer name, a path holding localhost, and another computer

## ServerConfig (Server)

### ServerConfig.buildFromEnv

```text
buildFromEnv(env)
  [y] if IMMICH_SERVER_URL is missing: throw, naming it
  [y] immichUrl = Hosting.getReachableUrl(IMMICH_SERVER_URL)
```

Unit tests, in server-config.test.ts:

- gives an address the container can reach when it names localhost in a container
- returns the address and key when both are present (existing)
- throws naming the missing setting and pointing at .env.example (existing)

## RequestGuard (Server)

### RequestGuard.constructor

```text
constructor(port, extraHosts = [])
  [y] ownHosts = localhost:port and 127.0.0.1:port
  [y] then each extra host as given
```

Unit tests, in request-guard.test.ts:

- allows a change when Host and Origin both name an extra host with no port
- the existing cases, which build the guard with no extra host

## main.ts (Cullgull)

```text
startup
  [n] pass hosting.extraHosts to RequestGuard
  [n] listen on hosting.listenAddress
```

Gaps: no unit test covers these two lines. The container trial in [the review](4-review.md) ran both, and the gate does not repeat it.
