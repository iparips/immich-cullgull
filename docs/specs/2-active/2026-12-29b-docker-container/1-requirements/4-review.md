---
created: 2026-12-29
updated: 2026-12-29
---

# Requirements Review Notes

## Requirements Review

2026-12-29. Verdict: not ready, with small spec edits needed. All are made, so the stage is now ready. D2 and the address it adds were written after this review, so the reviewer has not read them.

### Req-1: A reason given for D1 was false [fixed]

D1 said that staying off Immich's network keeps other containers from Cullgull's server. A trial showed that a container on another network can reach it through host.docker.internal, and pass RequestGuard (Server) with forged headers.

Fixed: D1 no longer claims it, and says neither option hides the server. A second trial showed that joining the network only leaves it behind when Immich is taken down, so that reason is corrected too.

### Req-2: An Immich address of 127.0.0.1 was not covered [fixed]

The requirements promised that .env needs no edit, but treated only localhost as the computer. From a container, 127.0.0.1:2283 is refused.

Fixed: localhost, 127.0.0.1 and [::1] all mean the computer.

### Req-3: A missing setting makes the container restart forever [fixed]

src/main.ts exits when a setting is missing, and Docker then restarts it. With no .env at all, no container starts, so there are no logs.

Fixed: the requirements state both behaviours.

### Req-4: "Photos looked at" could fail a check falsely [fixed]

Opening a photo does not count. GroupMover.moveOn (Page session) saves photos as looked at when their group is finished.

Fixed: the setup names the action, "Next group" on a group of unpicked photos.

### Req-5: The Linux note was only in an assumption [fixed]

The Docs section did not ask the README for it.

Fixed: it does now.

### Req-6: The Immich address shown was unsaid [fixed]

The start line and ImmichError (Immich) both name an address, which could be the one in .env or the one the container used.

Fixed: they name the one used.

### Req-7: Format breaches [fixed]

One check asserted two behaviours, the trial results sat among the assumptions, and two bullets ran to three sentences.

Fixed: the check is split, the results are in the requirements, and the bullets are shorter.
