---
created: 2026-12-29
updated: 2026-12-31
---

# Photo Cross-Posting From Immich

Queue photos while culling, then have them captioned and posted to Pixelfed and Instagram on a schedule.

Classification - Triage

## Status

| Stage        | Status      |
|--------------|-------------|
| Discovery    | Done        |
| Requirements | In progress |
| Design       | Not started |
| Build        | Not started |

## Contents

- This file: 1 Summary and goals, 2 Out of scope, 3 User flow
- [2-requirements.md](2-requirements.md): 4 Functional requirements
- [3-platforms.md](3-platforms.md): 5 Platform capabilities, 10 Account and app setup
- [4-architecture.md](4-architecture.md): 6 Architecture, 7 Data model
- [5-errors-and-security.md](5-errors-and-security.md): 8 Errors and duplicates, 9 Security and privacy
- [6-milestones-and-risks.md](6-milestones-and-risks.md): 11 Build milestones, 12 Risks and open questions

## 1. Summary and Goals

- Single user, posting to their own Pixelfed and Instagram accounts.
- Lives in the immich-cullgull repo, which already culls Immich photos and calls Mistral. Both run in one always-on Docker container.
- A post is a set of photos sharing an Immich post tag, whose shape is set in Settings, such as cullgull/2026-12/lisbon-trams.
- Posts go out on schedule without approval. Previewing and editing are available, never required.
- Works from a browser on the user's own computer. Only failure alerts reach the phone.

## 2. Out of Scope

- Facebook: no API posts to a personal timeline. A manual test checks whether Instagram's own sharing covers it.
- Facebook Pages, video, reels, stories, comments, likes and analytics.
- Editing or deleting published posts. Do that on the platform.
- Culling or posting from the phone.

## 3. User Flow

1. Cull in Immich Cullgull, and add the keepers to the posting album. Adding them in Immich works too.
2. Photos missing a post tag or a description appear in the Posts page's inbox. Groups already complete skip to step 4.
3. In the inbox, select the photos for one post, group them, and describe at least one.
4. Mistral drafts a caption, hashtags and alt text.
5. Optionally, open the Posts page, preview each platform's version and edit the text.
6. After an hour without a change to its photos, the post is ready.
7. At the next slot, the oldest ready post goes to both platforms.
8. The Posts page shows the status and link for each platform. A phone alert reports failures.
