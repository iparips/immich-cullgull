---
created: 2026-12-29
updated: 2026-12-29
---

# Container, Build Files and Docs

## Table of Contents

1. [The Key File](#the-key-file)
2. [Lines That Change Elsewhere](#lines-that-change-elsewhere)
3. [.env.example](#envexample)
4. [README.md](#readmemd)
5. [docs/user/posting/index.md](#docsuserpostingindexmd)
6. [docs/user/8-settings-and-saved-data.md](#docsuser8-settings-and-saved-datamd)
7. [AGENTS.md](#agentsmd)

## The Key File

Added to the Makefile. start gains the file as a prerequisite, so make creates it only when it is missing. It was tried with the Mac's own make: the second `make start` left the key alone.

```make
start: secrets/posting.key
	docker compose up -d --build

# Encrypts what the Posts page keeps. A new one means connecting Pixelfed again.
secrets/posting.key:
	mkdir -p secrets
	umask 077 && head -c 32 /dev/urandom | base64 > $@.new
	mv $@.new $@
```

## Lines That Change Elsewhere

- compose.yaml: under volumes, `- ./secrets:/app/secrets:ro`, with the comment "The folder, not the file, so that a lost key cannot stop the container."
- .gitignore: `secrets/`. .dockerignore already lets in only what it names.
- package.json, bundle: `NODE_ENV=production bun build src/culling/page/index.html --outdir dist/culling --minify --public-path=/ && NODE_ENV=production bun build src/posting/page/index.html --outdir dist/posting --minify --public-path=/`
- CullingServerFactory (Culling, new) reads `${repoRoot}/dist/culling`, and PostingServerFactory (Posting, new) `${repoRoot}/dist/posting`.
- .fallowrc.jsonc: src/posting/page/main.tsx joins entry. The comment "posting has a rule before it has a folder." comes out.
- eslint.config.mjs: models joins testUtils among the folders that are not packages. Without it, the new src/posting/models makes every import of a models folder fail.
- vite.config.mts: src/posting/page/main.tsx joins coverage's exclude, and the comment says three entry points.
- .github/workflows/build.yml: the build and report jobs gain actions/setup-node@v5 with node-version 22, before Bun. The tests use node:sqlite, which needs Node 22.13 or later.

The Dockerfile stays as it is, since it copies src and runs the bundle command.

## .env.example

```text
# Optional. A second Immich API key, which turns on the Posts page at http://posts.cullgull.localhost.
# README.md lists the four permissions it needs.
POSTING_IMMICH_API_KEY=
```

## README.md

A row at the end of the permissions table:

| Used for                                                    | Permissions                                  |
|-------------------------------------------------------------|----------------------------------------------|
| Posting to Pixelfed (optional), in a second key made for it | album.read, asset.read, asset.view, tag.read |

Under Contributing, the first paragraph gains: "The tests also need Node 22.13 or later. To work on the Posts page, run `make secrets/posting.key` once, then open http://posts.cullgull.localhost:2285."

Under What Leaves Your Computer, the first sentence becomes: "The page talks only to your Immich server, unless you set up summarising screenshots or posting to Pixelfed." A last sentence is added: "Connecting a [Pixelfed account](docs/user/posting/index.md) sends your server the name Cullgull and the address of the Posts page."

## docs/user/posting/index.md

A new page. It has a folder to itself, since a tenth numbered file would rename the other nine. docs/user/1-index.md links it last: "posting to Pixelfed from a page of its own".

```markdown
# Posting to Pixelfed

The Posts page connects your Pixelfed account. It is optional, and works only on the computer Cullgull runs on.

## Setting It Up

1. In Immich, create a second API key with only album.read, asset.read, asset.view and tag.read. It cannot change or delete a photo.
2. Set POSTING_IMMICH_API_KEY in .env to that key.
3. Run `make start`, which also creates secrets/posting.key.
4. Open http://posts.cullgull.localhost.

## Connecting Your Account

Type your server's address, such as pixelfed.example, and press "Connect". Approve access on your server, and you return to the Posts page. It shows your username and the day access expires, usually a year away.

- From 14 days before that day, the page asks you to connect again.
- Connecting another account replaces the first.
- Some servers review new apps first. The page says so, and an administrator there has to approve Cullgull before you can connect.

Anyone using this computer can open the page, since it has no login.

## What Is Kept

| File                         | Holds                                                   | If you delete it                                    |
|------------------------------|---------------------------------------------------------|-----------------------------------------------------|
| state/posting/posting.sqlite | The account, with its access encrypted                  | You connect again                                   |
| secrets/posting.key          | The key to that encryption. Back it up apart from state | `make start` makes a new one, and you connect again |
```

## docs/user/8-settings-and-saved-data.md

- The settings table gains: POSTING_IMMICH_API_KEY, Optional, "Turns on [posting to Pixelfed](posting/index.md)".
- Under Kept on Disk, after the table: "The Posts page keeps [its own files](posting/index.md#what-is-kept)."

## AGENTS.md

- The first bullet's last sentence becomes: "src/posting holds the Posts page, its server and everything about posting to Pixelfed."
- The Bun bullet becomes: "immich, server and wiring on every side, src/shared/mistral, levelling and photo-ids in src/culling, and store, secrets, pixelfed and accounts in src/posting run in Bun. Everything a page imports must stay free of them."
- The last bullet becomes: "Tests never call a real Immich, Mistral or Pixelfed."
- A new bullet: "Only src/main.ts imports bun:sqlite. Tests run in Node, and open the same SQL with node:sqlite through src/posting/testUtils."
