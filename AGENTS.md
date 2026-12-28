# Agent Guide

A local web page for culling an Immich album. Read the [README.md](README.md) first, then the page of the [user guide](docs/user/1-index.md) on what you are changing.

- src/immich, src/levelling, src/mistral and src/server run in Bun. Everything the page imports must stay free of them.
- This repo is public, so commit nothing private: no API key, real photo, or address, path, album name, photo name or library size from a real setup. This covers specs, tests, measurements and commit messages too.
- Before each commit, read the staged diff for anything private. Before each push, read every unpushed commit, since a later fix leaves the detail in the history. If one holds something private, stop and ask.
- The README holds the pitch, setup and risks. How each feature behaves goes in docs/user, even where an older spec says README.
- Tests never call a real Immich or Mistral.

## Review Tooling

- Gate: `bun run build`

## Skill Inputs

| Skill | Variable                  | Value                        |
|-------|---------------------------|------------------------------|
| sdd   | work_dir                  | docs/specs                   |
| sdd   | sdd.work_lifecycle_stages | 1-ideas, 2-active, 3-archive |
