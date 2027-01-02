---
created: 2027-01-02
updated: 2027-01-02
---

# Docs

The text each doc gains.

## Table of Contents

1. [docs/user/posting/index.md](#docsuserpostingindexmd)
2. [docs/user/8-settings-and-saved-data.md](#docsuser8-settings-and-saved-datamd)
3. [docs/user/7-summarising-screenshots.md](#docsuser7-summarising-screenshotsmd)
4. [.env.example](#envexample)
5. [README.md](#readmemd)
6. [AGENTS.md](#agentsmd)
7. [The Project's Sections](#the-projects-sections)

## docs/user/posting/index.md

The first paragraph becomes: "The Posts page publishes groups of your photos to Pixelfed, when you press a button. Mistral can write their text for you to correct. It is optional, and works only on the computer Cullgull runs on."

Under "Choosing What to Post", step 4 becomes: "Open the group from the Inbox or under Groups to write its text, or to correct what Mistral wrote. Once no photo is left under Ungrouped, "Review groups" there leads to them."

Before "Choosing What to Post":

```markdown
## The Inbox

The page opens on what needs you: access that is ending, photos in no group, and each group that something stops or that has suggested text to review. A group that is ready and only waits for "Publish now" is not listed.
```

After "Writing the Caption":

```markdown
## Having Mistral Write the Text

Set [MISTRAL_API_KEY](../8-settings-and-saved-data.md) in .env and run `make restart`. Mistral then writes a caption with hashtags, and alt text for each photo that will be sent, for every new group. Mistral charges for each request: one for each photo, and one for the caption.

- It starts when you make a group under Ungrouped, or first open one tagged elsewhere. You can close the page while it writes.
- To write only when you ask, take off the tick under Settings. "Suggest with Mistral" on a group's page works either way.
- Each suggested text has a blue outline until you change it. Publishing ends the review.
- What you type is never replaced by itself. "Suggest another" replaces the caption, and the alt text you did not change. "Undo suggestion" takes that back.
- A group from before this feature gets its text when you open it, if it has none at all.
- If Mistral fails, or Cullgull is stopped while it writes, the page says so. Press "Try again". Nothing is sent again by itself.

The hashtags include those trending on your Pixelfed server that fit the photos. They are read each time a caption is written.

### What Mistral Gets

- The pictures as they will be posted, with no place, date or name in the files.
- The title of the group, or the end of its tag.
- The descriptions your photos have in Immich. They may name a place or a person, and the text may then too, so read it before you publish.
- The alt text of the photos, and its own last text when you ask for another.
```

Under "What Is Kept", the row of posting.sqlite gains: "who wrote each text, and the tick for Mistral".

## docs/user/8-settings-and-saved-data.md

The row of MISTRAL_API_KEY becomes: "Turns on [summarising screenshots](7-summarising-screenshots.md), and [text for your posts](posting/index.md#having-mistral-write-the-text). With posting set up, each new group is sent unless you turn that off".

## docs/user/7-summarising-screenshots.md

After the first paragraph: "With posting to Pixelfed set up, the same key also has Mistral [write the text of each new group](posting/index.md#having-mistral-write-the-text). You can turn that off on its Settings page."

## .env.example

The comment on MISTRAL_API_KEY becomes:

```text
# Optional. An API key from https://console.mistral.ai/api-keys, to summarise screenshots, and to
# write the text of your posts. The screenshots you choose are sent to Mistral. With posting set up,
# so are the photos of each new group, until you turn that off on the Posts page.
```

## README.md

- Ways to Use It, under Other Jobs: the item on posting becomes "- Post photos to Pixelfed: group them by tag, correct the text Mistral suggests or type your own, and publish them as one post. See [Posting to Pixelfed](docs/user/posting/index.md)."
- What Leaves Your Computer: "unless you set up summarising screenshots or posting to Pixelfed" stays. After "More in [Summarising Screenshots]...": "With posting set up too, each new group's pictures, title, descriptions and alt text go to Mistral without being asked for, until you turn that off. More in [What Mistral Gets](docs/user/posting/index.md#what-mistral-gets)."
- After what connecting a Pixelfed account sends: "Before each suggested caption, Cullgull reads that server's trending tags, which tells it nothing of your photos."

## AGENTS.md

- In the Bun bullet, "deliveries and publishing in src/posting" becomes "deliveries, publishing, settings, suggestions and drafting in src/posting".
- A new bullet: "A text of a post is saved through TextRepository in src/posting/suggestions, never PostRepository, or Mistral could replace what the user typed."

## The Project's Sections

In a commit of their own, in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting:

- 4-architecture/1-architecture.md:49: "Mistral so far only summarises screenshots, for culling." becomes "Mistral writes their text, and summarises screenshots for culling."
- 4-architecture/4-components.md: Settings and Drafting move to the class built. Routes gains an arrow to Drafting. The bullet on "groups" gains: "drafting stands for suggestions and drafting, and posts-view and publishing read suggestions too."
- 4-architecture/5-shared-data.md: the texts Mistral wrote are kept by suggestions, not drafting.
