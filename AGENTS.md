# Agent Guide

A local web page for culling an Immich album. Read the [README.md](README.md) first, then the page of the [user guide](docs/user/1-index.md) on what you are changing.

- src has three sides. src/culling holds the culling page, its server and every rule about culling. src/shared holds only what posting will also use, with no culling rule in it. src/posting holds the Posts page, its server and everything about posting to Pixelfed.
- Shared imports neither culling nor posting, and those two never import each other. src/main.ts may import any side, and no side imports it. `bun run build` fails on a breach and names the file.
- Each folder in a side is a package. Name none after a folder inside a page, such as grid or shortcuts, since the lint rule on imports goes by folder name. Code outside it imports its index, a models file or the views index. testUtils is the exception: tests import it by path.
- A class that reaches anything outside the process, itself or through another class, lists it under Externals in its header. Each index.ts opens with a diagram of its package's key classes, where an arrow means uses and square brackets mark an external. Update both with the code.
- immich, server and wiring on every side, src/shared/mistral, levelling and photo-ids in src/culling, and store, secrets, pixelfed, accounts, groups, photos, posts-view, deliveries, publishing, settings, suggestions, drafting, queue and schedule in src/posting run in Bun. Everything a page imports must stay free of them.
- Name a class that answers HTTP requests a Controller, not Routes. A Router hands each request to the controller that answers it.
- Before changing src/posting/publishing or src/posting/deliveries, read [how double posts are prevented](docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing/2-design/02-double-posts.md). Fix that link when the spec is archived.
- A text of a post is saved through TextRepository in src/posting/suggestions, never PostRepository, or Mistral could replace what the user typed.
- Only src/main.ts imports bun:sqlite. Tests run in Node, and open the same SQL with node:sqlite through src/posting/testUtils.
- This repo is public, so commit nothing private: no API key, real photo, or address, path, album name, photo name or library size from a real setup. This covers specs, tests, measurements and commit messages too.
- Before each commit, read the staged diff for anything private. Before each push, read every unpushed commit, since a later fix leaves the detail in the history. If one holds something private, stop and ask.
- The README holds the pitch, setup and risks. How each feature behaves goes in docs/user, even where an older spec says README.
- Tests never call a real Immich, Mistral or Pixelfed.

## Review Tooling

- Gate: `bun run build`

## Skill Inputs

| Skill | Variable                  | Value                        |
|-------|---------------------------|------------------------------|
| sdd   | work_dir                  | docs/specs                   |
| sdd   | sdd.work_lifecycle_stages | 1-ideas, 2-active, 3-archive |
