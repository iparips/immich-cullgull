---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests

Every test the change adds, by the production method it covers. Tests run in Node with vitest, against node:sqlite, as today's do. All classes are Posting's unless marked otherwise.

- [02-mistral-and-settings.md](02-mistral-and-settings.md) - Mistral's question and key, the sixth migration and the tick
- [03-suggestions.md](03-suggestions.md) - who wrote each text
- [04-asking.md](04-asking.md) - what goes into a question, and how its answer is read
- [05-draft-plan.md](05-draft-plan.md) - which texts of a post are to be written
- [06-drafting.md](06-drafting.md) - when Mistral is asked
- [07-races.md](07-races.md) - typing, publishing and stopping while Mistral writes
- [08-server.md](08-server.md) - the view, the routes, publishing and the wiring
- [09-page.md](09-page.md) - the Inbox's lines, and what the page keeps
- [10-views.md](10-views.md) - the poll, and what the page shows

## What They Share

In src/posting/testUtils:

- aFakeMistral (new, fake-mistral.ts): a FetchFn that answers each chat request in turn with {altText} or {caption, hashtags}, by the name of the schema asked for. It keeps the bodies it was sent, can hold an answer back until a test lets it go, and can answer with a status.
- aDraftingSide (new, a-drafting-side.ts): the real GroupDrafter, DraftRunner, SuggestionRepository and TextRepository over aDatabaseWithTrams, with aFakeMistral. Descriptions, prepared pictures and trending tags come from mocks. Making a second one over the same database is a restart, as with aPublishingSide.
- aSuggestionView (new, in a-posts-view.ts): idle, with nothing written. aGroupView gives suggestion null, aPhotoView isSuggested false, and aPostsView a key with the tick on.
- aFakePostServices gains texts, suggestions, suggestionSettings and drafter as mocks. Its posts keeps saveOrder alone.
- aPostsApi gains the five new methods, answering with the same view, and readSuggestions with an empty list.

aDatabaseWithTrams writes its texts with PostRepository, so they have no row in suggested_text. A test that needs them typed saves them with TextRepository.saveTyped.

Retries in MistralRequestSender (Shared) wait 2 and 8 seconds, so a test of a passing status uses fake timers. The others answer 400, which is not tried again.
