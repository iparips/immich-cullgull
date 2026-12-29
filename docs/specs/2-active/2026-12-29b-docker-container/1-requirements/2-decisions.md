---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: Running in a Container

## D1: Does the container reach Immich through the computer's port, or by joining Immich's Docker network? [resolved 2026-12-29]

### Decision

Option 1. The user chose it after confirming that it opens no new port.

### Problem

A typical .env says `IMMICH_SERVER_URL=http://localhost:2283`. Inside a container, localhost is the container itself, so every request to Immich fails. The container needs another way there.

Scenario: someone clones the repo, fills in .env and starts the container beside their own Immich.

### Option 1: Through The Port Immich Opens On The Computer

Docker gives the computer a name, host.docker.internal, and the container uses it in place of localhost. The page opens with nothing else to set.

Pros
- It works for an Immich that is not in Docker.

Cons
- Immich must keep its port open on the computer, as its standard setup does.

### Option 2: By Joining Immich's Docker Network

The container calls Immich by its container name. The user must first look up the network's name, which differs between setups, and add it to the settings.

Pros
- It works even if Immich stops opening a port on the computer.

Cons
- Cullgull does not start while that network is missing.
- Taking Immich down leaves its network behind while Cullgull is on it.

### Recommendation

Option 1: it needs no extra setting.

Neither option hides Cullgull from other containers. On Docker Desktop, any container can reach a port published on 127.0.0.1, and a program can forge the headers the website check reads. `bun start` has the same exposure.

## D2: Does the page get a name of its own, cullgull.localhost? [resolved 2026-12-29]

### Decision

Option 1. The user asked for a local name, and accepted that groups start afresh there.

### Problem

The page opens at http://localhost:2285, and refuses requests made to any other name.

Scenario: the user wants to open the page without remembering a port number.

### Option 1: Add http://cullgull.localhost, And Keep The Old Address

The user types cullgull.localhost. The computer already points names ending in .localhost at itself, so there is nothing else to set up.

Pros
- Browsers treat .localhost names as secure, so copying a screenshot summary still works.

Cons
- Groups, crops and the thumbnail size saved at the old address do not show at the new one.
- The container also needs port 80 on the computer.

### Option 2: Keep Only http://localhost:2285

The user bookmarks the address with its port.

Pros
- Saved groups stay where they are, and port 80 is not needed.

Cons
- The address is harder to remember.

### Recommendation

Option 1: marks are Immich tags and show at both addresses, so only unfinished groups and sizes are left behind.

## Assumptions

- The computer is a Mac running Docker Desktop. On Linux, host.docker.internal needs an extra line in the Compose file, and files in state may end up owned by root.
- Docker Desktop is set to start at login. If it is not, Cullgull stays off after a restart until Docker is opened.
- Nothing else on the computer uses port 80. If something does, the container does not start, and Docker does not try again. The user stops that program or takes the port out of the Compose file, then runs `docker compose up -d` again.
- `bun start` and the container never run together, since both need port 2285 and the second fails to start. If both could run, they would write to the same state files at once.
