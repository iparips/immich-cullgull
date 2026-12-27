---
created: 2026-12-27
updated: 2026-12-27
---

# Design Prompt

Spent: it started the session that wrote this design.

```text
Write the design for the spec in docs/specs/3-archive/2026-12-27c-album-culling-page. This is design only: write no production code and change nothing outside the spec folder.

The user's Immich is live and holds their real photo library. Read from it only: do not tag, trash or edit any photo or album, and do not restart or reconfigure its containers.

Read in order: index.md, 1-requirements/1-requirements.md, every file in 1-requirements/decisions starting with 1-index.md, 1-requirements/2-acceptance-criteria.md, then 1-requirements/3-review.md. All four decisions are settled: implement them, do not reopen them.

The change: a local web page, separate from Immich, where the user compares similar photos from an album side by side, picks the keepers and trashes the rest.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Repo conventions are in AGENTS.md. The page is new, so drop any design-format.md section about changing existing behaviour that has no content here, rather than inventing some.

Verify before trusting, all read on 2026-12-27 against Immich v4.0.1:
- Immich allows cross-origin requests only in development mode, so a page on another port needs its calls passed through a server of its own.
- A trash request holding one bad ID fails whole, and the error names no photo.
- Asking for the full-size version returns the original file where a browser can show it, and falls back to the preview where it cannot.
- An album's photos are read through POST /api/search/metadata.

The decision with teeth is D4 with full-size loading. A group opens with every photo in view and can hold 60, while a large JPEG can be 52 megapixels, about 200 MB of memory once open. The design must say how photos load, how many stay in memory, and how zoom stays in step when sizes and shapes differ.

Also settle where looked-at photos are remembered, and how the API key is kept out of the browser and out of git.

Secondary: whether the page runs from Immich's Compose file or on its own. It must not be reachable from the internet, and Immich must start without it.

The repo has no comparable tests. Plan the unit tests in whatever stack the design picks, and say why it picked it.

If the spec is wrong, report it and fix the spec rather than designing around it.

Permissions: this project asks before every curl command. Prefer gh or the web tools for reading upstream files.
```
