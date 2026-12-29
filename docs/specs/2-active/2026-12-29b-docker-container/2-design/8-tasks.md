---
created: 2026-12-29
updated: 2026-12-29
---

# Tasks

## The Commits, In Order

Each passes `bun run build` on its own.

1. Let the server run in a container: Hosting (Server, new) with its tests, then ServerConfig, RequestGuard (Server) and src/main.ts. It is one commit, since the class does nothing until all three use it.
2. Add the Dockerfile, .dockerignore and compose.yaml, then run the checks below. No test covers src/main.ts or these three files.
3. Update README.md and docs/user/8-settings-and-saved-data.md.
4. Add the Makefile, rename the start script to dev, and update the README and pages 7, 8 and 9 of the user guide, per D3.

## Trying It Without Touching The User's Page

The user may have `bun run dev` or the container running on port 2285. Work in a copy outside the repo:

1. Copy the committed files with `git archive`, and write a .env naming a fake Immich on a spare port of the computer. Never copy the real .env.
2. In the copy's compose.yaml, change the ports on the computer's side to spare ones, and give the image and the container other names.
3. Run Docker Compose with `-p` and a project name of its own.
4. Send requests with curl, setting the Host header to cullgull.localhost or localhost:2285, since RequestGuard (Server) refuses the spare ports.
5. Remove the container, its network and its image.

| Check                                                   | Expected                              |
|---------------------------------------------------------|---------------------------------------|
| Start line with IMMICH_SERVER_URL on localhost          | Names host.docker.internal, same port |
| GET / with Host cullgull.localhost, then localhost:2285 | 200 for both                          |
| GET /api/albums with Host cullgull.localhost            | The fake Immich receives a request    |
| PUT with a matching Origin, then with another website's | Not 403, then 403                     |
| Add a line to a state file, then down and up again      | The line is still there               |
| Kill Bun inside the container                           | It runs again within seconds          |
| Stop it                                                 | Under a second, with exit code 143    |
