# Agent Guide

A local web page for culling an Immich album. Read the [README.md](README.md) first.

- src/immich, src/mistral and src/server run in Bun. Everything the page imports must stay free of them.
- This repo is public, so commit nothing private: no API key, real photo, or address, path, album name, photo name or library size from a real setup. This covers specs, tests, measurements and commit messages too.
- Before each commit, read the staged diff for anything private. Before each push, read every unpushed commit, since a later fix leaves the detail in the history. If one holds something private, stop and ask.
- Tests never call a real Immich or Mistral.

## Review Tooling

- Gate: `bun run verify`

## Skill Inputs

| Skill | Variable                  | Value                        |
|-------|---------------------------|------------------------------|
| sdd   | work_dir                  | docs/specs                   |
| sdd   | sdd.work_lifecycle_stages | 1-ideas, 2-active, 3-archive |
