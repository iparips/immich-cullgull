---
created: 2026-12-29
updated: 2026-12-29
---

# Decisions: Design

No decision is open. D1 and D2 were settled with the requirements, and the trials settled what the design had left to choose.

## Assumptions

- No value in .env holds a dollar sign or an unclosed quote. Compose reads .env for its own use even though it is mounted. It warned about the value `ab$cd#e`, and refused to start on `a${b` and on `"abc`, all of which Bun accepts. Immich and Mistral keys are plain letters and digits, so a real file should not meet this. If one does, Compose names the bad value, and the user corrects it.
- An Immich address naming localhost uses http, as Immich's standard setup does. With https, the certificate would name localhost while the container asks for host.docker.internal. The connection would then fail, and the address would have to be one the certificate names.
- The server may run as root inside the container. On Docker Desktop, files in state still belong to the user. On Linux they would belong to root, as the requirements already say.
- A computer restart behaves like a restart of Docker. Trials covered a crash but not a restart, which would have stopped the user's other containers. If it fails, the acceptance check for it shows so, and the fix is in compose.yaml or in Docker Desktop's settings.
