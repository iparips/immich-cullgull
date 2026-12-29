---
created: 2026-12-29
updated: 2026-12-29
---

# Acceptance Criteria: Running in a Container

## Setup

- Docker Desktop, set to start at login
- A real Immich server on the same computer, with a small album of photos that can be deleted
- A .env that works with `bun start`, naming Immich as localhost
- Groups and a thumbnail size saved at http://localhost:2285 with `bun start`
- One group of unpicked photos finished with "Next group" under `bun start`
- `bun start` stopped, then `docker compose up -d` run with .env unchanged

### Saved groups carry over at the old address

```gherkin
Given the container running
When  the user opens the same album at http://localhost:2285
Then  the same groups and thumbnail size show
```

If the album fails to load, the container may be looking for Immich inside itself.

### Changing a photo works at the new address

```gherkin
Given a photo open on its own at http://cullgull.localhost
When  the user presses R, tilts it, and presses Enter
Then  the straightened photo replaces it in the album
```

If the page says "Only the culling page itself may make changes.", the website check does not know the new address.

### It comes back after a restart

```gherkin
Given the container running
When  the user restarts the computer and logs in
Then  the page opens at http://cullgull.localhost with no command typed
```

### Looked-at photos outlast the container

```gherkin
Given the group finished with "Next group" under bun start
When  the user runs docker compose down, then docker compose up -d, then presses A in that album
Then  "Auto group" does not offer those photos again
```

### Other devices cannot open the page

```gherkin
Given a phone on the same Wi-Fi as the computer
When  the user opens the computer's network address, on port 80 and then on port 2285
Then  the phone cannot connect to either
```

If the phone shows "This address is not the culling page.", the port is published too widely.

### The image holds no secrets

```gherkin
Given an image built in a folder holding .env and state
When  the user lists the files in the image's app folder, with nothing mounted
Then  neither .env nor any file from state is there
```
