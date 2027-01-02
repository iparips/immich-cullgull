---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Server

## Table of Contents

1. [SuggestionViewBuilder.build, isSuggested](#suggestionviewbuilderbuild-issuggested)
2. [PostsViewReader.read and GroupViewBuilder.build](#postsviewreaderread-and-groupviewbuilderbuild)
3. [PostController](#postcontroller)
4. [GroupingController](#groupingcontroller)
5. [SuggestionController](#suggestioncontroller)
6. [SettingsController](#settingscontroller)
7. [PostingConfig.buildFromEnv](#postingconfigbuildfromenv)
8. [PostingServerFactory.build](#postingserverfactorybuild)

## SuggestionViewBuilder.build, isSuggested

Test file: src/posting/posts-view/tests/suggestion-view-builder.test.ts

```text
new post, with a typed text or none: gives null
awaited texts, one of a photo that is gone and one past the limit: counts them all, and names only the others
failed with only a photo that is gone awaited: is idle
suggested caption and alt text: both are marked
reviewed or typed text: is not marked
one text that can go back: can be undone
```

## PostsViewReader.read and GroupViewBuilder.build

Test file: src/posting/posts-view/tests/posts-view-reader.test.ts

```text
group written by Mistral: holds its suggestion, and marks its photo
any view: says whether there is a key, and whether the tick is on
```

The expected views of today gain suggestion, isSuggested and mistral. group-view-builder.test.ts:21 passes the limits and an empty map.

## PostController

Test file: src/posting/server/controllers/tests/post-controller.test.ts. The tests of PUT caption and alt-text expect TextRepository.saveTyped, with null or the photo's ID as the key.

## GroupingController

Test file: src/posting/server/controllers/tests/grouping-controller.test.ts

```text
group made: drafts it before the view is read
photos added: drafts them before the view is read
change that Immich refused: drafts nothing
```

## SuggestionController

Test file: src/posting/server/controllers/tests/suggestion-controller.test.ts

```text
POST opened: drafts, and answers with the view
POST suggestions
  saves each unsaved text, then asks for another, and answers 202 with the view before the writing ends
  isAgain: asks again instead
  locked post: throws PostingRefusal, and saves nothing
  field missing or no text: throws BadRequest
POST suggestions/undo
  brings the texts back, and answers with the view
  locked post: throws PostingRefusal
GET suggestions: gives each post being written, with the number of texts awaited
```

SuggestionRequestReader.read is covered by these.

## SettingsController

Test file: src/posting/server/controllers/tests/settings-controller.test.ts

```text
PUT settings/suggestions: saves the tick, and answers with the view
isOn is no true or false: throws BadRequest
```

## PostingConfig.buildFromEnv

Test file: src/posting/server/tests/posting-config.test.ts

```text
MISTRAL_API_KEY set: holds its settings
```

## PostingServerFactory.build

Test file: src/posting/wiring/tests/posting-server-factory.test.ts. It covers DraftingFactory.build too.

```text
group made, with a key for Mistral: its question goes to Mistral with that key
no key: POST suggestions is refused, naming MISTRAL_API_KEY
post cut off while writing: shows as failed once drafter.recover has run
```

src/main.ts has no test, as today.
