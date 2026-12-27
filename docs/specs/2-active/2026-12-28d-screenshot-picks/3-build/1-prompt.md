---
created: 2026-12-28
updated: 2026-12-28
---

# Build Prompt

Paste the block into a fresh session at the repo root to build the feature. Start it only once the grid console is merged into main, this design is brought up to date with it, and no other session is working in this checkout.

```text
Build the spec in docs/specs/2-active/2026-12-28d-screenshot-picks: selected screenshots are read by a model at Mistral, and a new screen lists what they show, to copy before the screenshots are deleted.

Read first: index.md, everything in 1-requirements, then in 2-design: 2-design.md, 6-tasks.md and 8-decisions.md. Read the rest just before the commit that needs it. For commit 1: 3-reading-screenshots.md, 4-sending-to-mistral.md, and files 2 and 3 in interfaces and 2 to 4 in unit-tests. For commits 2 and 3: 5-weekly-picks-screen.md, wireframes/1-index.md with its pictures, and the other files in both folders. 7-readme-text.md goes with every commit.

Work on a new branch, screenshot-picks, made from main. Repo conventions are in AGENTS.md.

Verify before trusting:
- The working tree is clean, and the line numbers, those of 17ab6f2, still point at the code named.
- The grid console is merged into main, and this design matches its code. If either is not so, stop and say so.
- The view addresses spec in 2-active is still not built. If it is, bring this design up to date before starting, as the end of 5-weekly-picks-screen.md says.
- Mistral still offers deepseek-v4-1-flash-1214. Its release notes list what replaced it, if not.
- Every place that builds an AlbumContents or renders AlbumGrid is listed. Specs built since may have added one.

After commits 2 and 3, check in headless Chrome what 6-tasks.md lists. Use made-up screenshots and stand-ins for Immich and Mistral, never the user's library or key.

The gate, bun run verify, reformats files and rebuilds the page the user may have open. Use bunx vitest run while working, and run the gate once each commit is ready.

Load the sdd skill and run its Build workflow, which owns the guidelines, the commits, fixing a wrong spec, and the handover to the review session.
```
