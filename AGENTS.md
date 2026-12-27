# Agent Guide

A local web page for culling an Immich album. Read the [README.md](README.md) first.

- src/immich and src/server run in Bun. Everything the page imports must stay free of them.
- Never commit an API key, a real photo, or an address or path from a real setup.
- Tests never call a real Immich.

## Review Tooling

- Gate: `bun run verify`

## Skill Inputs

| Skill | Variable                  | Value                        |
|-------|---------------------------|------------------------------|
| sdd   | work_dir                  | docs/specs                   |
| sdd   | sdd.work_lifecycle_stages | 1-ideas, 2-active, 3-archive |
