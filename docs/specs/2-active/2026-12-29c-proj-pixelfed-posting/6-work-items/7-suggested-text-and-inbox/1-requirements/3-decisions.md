---
created: 2027-01-02
updated: 2027-01-02
---

# Decisions: Suggested Text and the Inbox

## D19: Does Mistral write for the groups that exist before this feature arrives? [resolved 2027-01-02]

### Decision

Option 2, for groups with no text at all. The user: "yes, unless they have been published or already have values". An old group with a caption or any alt text is sent only when the user presses the button. One with neither gets its text when it is next opened, as a group tagged in Immich does. A published group is never sent.

### Problem

Some groups are in Cullgull already, often with a caption and no alt text. The tick in Settings starts on, and a group tagged in Immich is sent when it is first opened. Cullgull does not know which of the old groups were opened before.

Scenario: the user updates Cullgull with ten such groups, then opens one to read its caption.

### Option 1: Only When Asked

Nothing is sent. The user sees their caption, the empty alt text, and "Suggest with Mistral".

Pros
- An update never sends photos, or costs money, for a group the user thought finished.

Cons
- One press for each old group that should have text. It replaces the caption too, until "Undo suggestion".

### Option 2: When Each Is Opened

The photos are sent, and the empty alt text fills in. The caption stays.

Pros
- Old groups get alt text with no press.

Cons
- Opening a group to read it sends its photos, which the user may not expect.

### Recommendation

Option 1: the first release holds few groups, and a surprise here cannot be taken back.

## D18: Does the Inbox list a group that is ready, and only waits for "Publish now"? [resolved 2027-01-02]

### Decision

Option 2, for now. The user: "not for now, as the main use case for the app is scheduled publication".

### Problem

The Inbox lists groups that something stops, and groups with text from Mistral to review. A group whose text the user typed, with nothing wrong, is in neither case. It is not on Pixelfed, and the Inbox says "Nothing needs you."

Scenario: the user turns suggestions off, types the text of five groups on Sunday, and publishes two. On Wednesday they open the Posts page, which opens on the Inbox.

### Option 1: Yes, As "Ready to publish"

The user sees the three groups, each with "Ready to publish" and "Open". Once the schedule is built, approving a group takes it off the list.

Pros
- An empty Inbox means that everything is published, or will be.

Cons
- A group held back on purpose stays in the list, and in its number.

### Option 2: No, Only What Is Wrong Or Unread

The user sees "Nothing needs you." The three groups are under Groups, which does not say that they are ready.

Pros
- Each line is something to fix or to read.

Cons
- A finished group can be forgotten.

### Recommendation

Option 1: the page is there to show what stands between a photo and its post, and here that is the user.

## D20: In which language does Mistral write? [resolved 2027-01-02]

### Decision

Option 1. The user: "australian english".

### Problem

Mistral can write in any language. With nothing to tell it which, it may guess differently for two groups.

Scenario: a group is titled "Elétricos de Lisboa", and one photo's description is in Portuguese. The reader is a follower on Pixelfed. Either option is one line in the instructions, so it is cheap to change later.

### Option 1: Always English

The follower reads an English caption, with Australian spelling.

Pros
- Every group is in the same language.

Cons
- A user who posts in another language corrects every text.

### Option 2: The Language Of The Title And Descriptions

The follower reads a Portuguese caption. A group with no description and the title "Night market" gets English.

Pros
- It follows the user with nothing to set.

Cons
- A foreign place name as a title can switch the language by mistake.

### Recommendation

Option 1: it is predictable, and a wrong language costs the most to correct.

## Assumptions

- The tick starts on for a user whose MISTRAL_API_KEY was added for screenshots alone, as the agreed wireframes of Settings show it ticked. The first group made after the update is then sent without a question. If that is too much, the tick starts off, which changes one value.
- Mistral's model describes pictures well enough to be worth correcting. It has only read screenshots so far. If it does not, MISTRAL_MODEL takes another that reads pictures.
- Trending tags stay worth having while a group waits in the Queue. Pixelfed counts them over two weeks, so they change slowly. A group that waits for months may carry stale ones. Changing them at the posting time would send text nobody approved, so the remedy would be a warning on old captions.
