---
created: 2027-01-02
updated: 2027-01-02
---

# Tasks

Each commit leaves `bun run build` green on its own. Line numbers were read at commit 0518fb6. Classes are Posting's unless marked otherwise.

1. Let a question hold text and a picture, and read Mistral's settings in Shared.
   - src/shared/mistral/json-question.ts:5, mistral-request-sender.ts:33-51 and mistral-settings.ts, with their tests
   - src/culling/server/server-config.ts:7, 27 and 48-52, and server-config.test.ts:57-79
2. Add the sixth migration and TextRepository.saveTyped, and save typed text through it.
   - src/posting/store/posting-schema.ts:75-81, and posting-schema.test.ts:50-63, 94 and 116
   - src/posting/server/controllers/post-controller.ts:70-82, and post-services.ts:16-31
   - src/posting/publishing/confirmed-post-publisher.ts:18-31, and src/posting/wiring/publishing-factory.ts:29-38 and 51-60
   - src/posting/wiring/post-services-factory.ts:54-76 and 96-103
   - src/posting/testUtils/fake-post-services.ts:42-62, and a-publishing-side.ts:50-62 and 102
3. Add SuggestionRepository, SettingRepository and SuggestionSettings, and give the view what was suggested, and whether there is a key.
   - src/posting/posts-view/posts-view-reader.ts:25-27, 44-51 and 99-108, and group-view-builder.ts:10-35, with group-view-builder.test.ts:21
   - src/posting/wire/models/posts-view.ts:10-58, and src/posting/testUtils/a-posts-view.ts
   - src/posting/server/posting-config.ts:5-21, with its test, and posting-server-factory.test.ts:59
   - src/posting/testUtils/a-view-reader.ts:17-20, and posts-view-reader.test.ts:66-70
4. Add src/posting/drafting with its readers, the two controllers and DraftingFactory, with aFakeMistral, aDraftingSide and the tests of races. Draft the groups that are made or added to, end the review on "Publish now", and recover at the start. It is one commit, since fallow refuses what only a test uses.
   - src/posting/models/posting-refusal.ts, and src/posting/rules/post-checker.ts:25-27
   - src/posting/immich/index.ts and src/posting/pixelfed/index.ts
   - src/posting/server/controllers/grouping-controller.ts:29-31 and 52-75
   - src/posting/wiring/posting-server-factory.ts:55-72 and 84-93, and posting-side.ts
   - src/main.ts:55-56
5. Show the suggestions on a group's page: the marks, the button, the heading and the poll.
   - src/posting/page-api/posts-api.ts, and src/posting/testUtils/a-posts-api.ts
   - in src/posting/page/hooks: typed-texts.ts:20-43, use-typed-texts.ts, use-posts.ts:9-36, which needs its texts in a hook of their own to stay within 20 lines, and sending/use-publishing-poll.ts
   - in src/posting/page/views/group-pages: group-editor.tsx, group-heading.tsx, caption-box.tsx:33, photo-card.tsx:70 and saved-text-box.tsx
6. Add the tick to Settings.
   - src/posting/page/views/settings-page.tsx, and current-page.tsx:36-56
7. Add the Inbox, and open the page on it.
   - src/posting/page/hooks/use-address.ts:3-30, and src/posting/page/views/app.tsx, page-bar.tsx and current-page.tsx
   - src/posting/page/views/account-summary.tsx:7-12, and src/posting/rules/index.ts
8. Change the docs, per [6-docs.md](6-docs.md). The project's sections go in a commit of their own.

A package's index.ts arrives in the commit that first imports it. A method of commits 2 and 3 that waits for its caller, such as TextRepository.undo, arrives with that caller, and its tests with it.

## Trying It In A Browser

After commits 5 and 7, try the page against three small Bun scripts outside the repo: the made-up Immich and Pixelfed of [Publishing](../../3-publishing/2-design/03-tasks-and-docs.md#trying-it-in-a-browser), and a made-up Mistral. That document says how to keep clear of the user's container.

- CHAT_URL is fixed in MistralRequestSender (Shared). Start the trial with a preload that gives fetch the made-up Mistral for that address, and never with a real key.
- The made-up Mistral answers after 5 seconds, so there is time to type, take a photo out, publish, and stop the trial. The made-up Immich gives exifInfo.description for one photo, and the made-up Pixelfed a list of trending tags.
- Compare each state with the [wireframes](wireframes/1-index.md).
- Stop the trial while a group is written, and start it again. The Inbox has to say so, and the made-up Mistral must get no request until "Try again".
- Read what the made-up Mistral was sent: no file name, no tag, no place and no date.
