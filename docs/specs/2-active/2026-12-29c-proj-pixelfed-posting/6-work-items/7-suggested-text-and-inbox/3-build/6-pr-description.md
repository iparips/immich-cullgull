---
created: 2027-01-02
updated: 2027-01-02
---

# Suggest text with Mistral, and list what needs the user

## Motivation

Each group needs a caption, hashtags and alt text before it can be posted, and the user wrote all of it by hand. Mistral now writes a first version, and the new Inbox lists what needs the user.

## Outline

- A new group gets alt text for each photo, then a caption with hashtags, in the background. The hashtags include the trending ones of the Pixelfed server that fit.
- What the user types is never replaced by itself. An answer that comes after the user typed, took the photo out or published is dropped.
- "Suggest another" asks for other words, "Undo suggestion" takes them back, and "Try again" writes only what is missing after a failure.
- Suggested text is marked until the group is published. What goes out is the text as it was when "Publish now" was pressed.
- The Posts page opens on the Inbox: expired access, photos in no group, and each group that needs the user.
- Mistral charges, and gets the photos and their descriptions. A tick in Settings stops it for new groups. It starts on when MISTRAL_API_KEY is set.
- A restart while Mistral writes leaves the group failed, and sends nothing until asked.
- The database gains three tables. Text from before counts as typed.

The branch also holds the requirements of Queue and schedule, which is not built here. The rules on who may write a text are in 2-design/3-keeping-text.md of the spec 7-suggested-text-and-inbox.

## Test plan

- `bun run build`: 3,146 tests. They include each change the user can make while Mistral writes, against a made-up Mistral.
- Tried in Chrome against a made-up Immich, Pixelfed and Mistral during the build. The review's fixes are tests and one comment.
- Still to do by hand with a real Mistral: the five acceptance criteria.
