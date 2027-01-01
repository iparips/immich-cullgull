---
created: 2026-12-31
updated: 2027-01-01
---

# Architecture of the Posting Feature

This covers the whole [posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/index.md), from culling to Instagram, as three C4 diagrams. Each one opens up a box of the one before:

1. [Systems](#systems), below - Cullgull and the systems it talks to
2. [3-containers.md](3-containers.md) - what runs and what is stored inside Cullgull
3. [4-components.md](4-components.md) - the key packages inside the server

## Colours

All three diagrams use the same ones:

| Colour | Meaning                                         |
|--------|-------------------------------------------------|
| Green  | Built                                           |
| Blue   | Designed, not built                             |
| Orange | Required, not designed                          |
| Purple | Later milestones                                |
| Grey   | A person, or a system Cullgull does not contain |

A box that is partly built has the colour of what is built, and the text under the diagram says what is missing.

## Systems

```mermaid
flowchart LR
    User["Photographer [Person]<br/>culls photos, groups them, approves posts"]
    Cullgull["Cullgull [Software System]<br/>TypeScript, React and Bun, in Docker<br/>culls albums, and posts photos from one of them"]
    Immich["Immich [External System]<br/>self-hosted photo server, REST API<br/>holds photos, albums, tags and descriptions"]
    Mistral["Mistral [External System]<br/>hosted AI models, chat completions API<br/>suggests captions, hashtags and alt text"]
    Pixelfed["Pixelfed [External System]<br/>PHP and Laravel, Mastodon-style REST API<br/>publishes the posts"]
    Instagram["Instagram [External System]<br/>Meta's API<br/>publishes the posts"]
    Ntfy["ntfy [External System]<br/>push messages over HTTP<br/>alerts the phone"]

    User -->|"uses, in a desktop browser<br/>HTTP, this computer only"| Cullgull
    User -->|"uploads and describes photos<br/>browser or app"| Immich
    Cullgull -->|"reads photos, writes tags<br/>JSON over HTTP, API key"| Immich
    Cullgull -->|"sends photos and descriptions<br/>JSON over HTTPS, API key"| Mistral
    Cullgull -->|"signs in, uploads, posts<br/>JSON and form data over HTTPS, OAuth 2"| Pixelfed
    Cullgull -->|"signs in, posts<br/>JSON over HTTPS, OAuth 2"| Instagram
    Instagram -->|"fetches prepared photos<br/>HTTPS, through Tailscale Funnel"| Cullgull
    Cullgull -->|"reports a failure<br/>HTTPS"| Ntfy

    classDef built fill:#1b5e20,stroke:#81c784,color:#ffffff
    classDef later fill:#4a148c,stroke:#ce93d8,color:#ffffff
    classDef outside fill:#424242,stroke:#bdbdbd,color:#ffffff
    class Cullgull built
    class Instagram,Ntfy later
    class User,Immich,Mistral,Pixelfed outside
```

Arrows: uses-relationship (client to supplier). Each says what for, then the technology.

- Of posting, only the sign-in to Pixelfed is built. Mistral so far only summarises screenshots, for culling.
- Instagram fetches photos from an address, while Pixelfed takes uploads. So only Instagram makes part of Cullgull face the internet.
- [2-pixelfed-facts.md](2-pixelfed-facts.md) has every request to Pixelfed.
