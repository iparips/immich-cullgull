---
created: 2027-01-02
updated: 2027-01-02
---

# Keeping Text

Who may write a text, and what happens when two try at once. Every class is Posting's and new, unless its package is named in the [design](2-design.md) as changed.

## Table of Contents

1. [The Tables](#the-tables)
2. [What Each Origin Means](#what-each-origin-means)
3. [Two Ways To Write A Text](#two-ways-to-write-a-text)
4. [Races](#races)
5. [Publishing](#publishing)
6. [Undoing](#undoing)
7. [What The Queue Joins Onto](#what-the-queue-joins-onto)

## The Tables

The sixth migration. A released migration never changes, so a fault found later needs a seventh.

```sql
CREATE TABLE setting (name TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE suggestion (
  post_id INTEGER PRIMARY KEY REFERENCES post(id),
  run_id INTEGER NOT NULL DEFAULT 0, -- counts up, so that the answer of an older run is known
  state TEXT NOT NULL DEFAULT 'idle' CHECK (state IN ('idle', 'writing', 'failed')),
  failure TEXT, -- only while failed
  has_written INTEGER NOT NULL DEFAULT 0,
  is_to_review INTEGER NOT NULL DEFAULT 0,
  was_to_review INTEGER NOT NULL DEFAULT 0 -- before the last run, for undo
);
CREATE TABLE suggested_text (
  post_id INTEGER NOT NULL REFERENCES post(id),
  asset_id TEXT NOT NULL, -- empty for the caption
  origin TEXT NOT NULL CHECK (origin IN ('untouched', 'suggested', 'reviewed', 'typed')),
  is_awaited INTEGER NOT NULL DEFAULT 0,
  previous_text TEXT, previous_origin TEXT, -- before the last run, or NULL with nothing to undo
  last_suggestion TEXT, -- what Mistral wrote last, whatever became of it
  PRIMARY KEY (post_id, asset_id)
);
INSERT INTO suggested_text (post_id, asset_id, origin)
  SELECT id, '', 'typed' FROM post WHERE caption <> '';
INSERT INTO suggested_text (post_id, asset_id, origin)
  SELECT post_id, asset_id, 'typed' FROM photo WHERE alt_text <> '';
INSERT INTO suggestion (post_id) SELECT DISTINCT post_id FROM suggested_text;
```

- The texts stay in post.caption and photo.alt_text. The new tables only say where each came from.
- A post with no row in suggestion is new: nobody opened it, and Mistral was not asked. Text typed for it has its row in suggested_text all the same, so the first opening leaves that text alone. So a group from before with any text is not new, and one with none is, as [D19](../1-requirements/3-decisions.md) wants.
- A photo with no row in suggested_text is one the group has not seen.

## What Each Origin Means

| Origin    | The text is                                          | "Suggest another" replaces it | Outlined |
|-----------|------------------------------------------------------|-------------------------------|----------|
| no row    | Empty, and the photo is new                          | yes                           | no       |
| untouched | Empty, and nobody wrote it                           | yes                           | no       |
| suggested | Mistral's, unchanged, and not reviewed               | yes                           | yes      |
| reviewed  | Mistral's, unchanged, and published or approved once | yes                           | no       |
| typed     | The user's, or emptied by the user                   | the caption only              | no       |

## Two Ways To Write A Text

Every save goes through TextRepository, in one transaction with its origin.

- TextRepository.saveTyped does nothing when the text equals the stored one. Otherwise it saves it, sets typed and clears is_awaited. When that was the last awaited text of a failed post, the post becomes idle.
- TextRepository.saveConfirmed is for what "Publish now" confirmed. It does the same, but a blank text over one Mistral wrote counts as untouched, since the page may not have shown it yet.
- TextRepository.saveSuggested keeps the text and origin it replaces as the previous ones. It saves the new text, also as last_suggestion, sets suggested, clears is_awaited, and sets has_written and is_to_review.

DraftRunner calls TextRepository.saveSuggested only right after DraftPlan.isAwaiting said yes on a plan it has just read. Nothing is awaited between the two, so no request can come in between.

SuggestionRepository.finish and SuggestionRepository.begin delete the row of an untouched text they stop waiting for, unless Mistral wrote it once: last_suggestion would go with the row. So a photo taken out before its turn counts as new when it comes back.

## Races

| While Mistral writes                          | What happens                                                                                        |
|-----------------------------------------------|-----------------------------------------------------------------------------------------------------|
| The user types in a box                       | Its is_awaited goes. The answer is dropped, and the other texts go on                               |
| A late save repeats the stored text           | Nothing changes, so the caption stays awaited                                                       |
| A photo is taken out, or moved past the limit | It is no longer in DraftPlan.sentPhotos, so its answer is dropped                                   |
| The group is left with no photo               | DraftPlanReader.read gives null, and the run ends                                                   |
| Photos are added                              | They become awaited, and the same run takes them                                                    |
| "Publish now" is confirmed                    | TextRepository.endReview makes the post idle and counts run_id up, so the run ends                  |
| A publish fails, and the user asks again      | The new run has another run_id. The old one ends at its next step                                   |
| The user asks between that and the lock       | DeliveryRepository.isLocked is true by the time an answer comes, so the run ends                    |
| Cullgull stops                                | At the next start GroupDrafter.recover makes the post failed. Nothing is sent                       |
| Two tabs press the button                     | The second finds the post writing, saves what was typed there and not saved yet, and starts nothing |

An error is treated as an answer is: when its text is no longer awaited, it is dropped and the run goes on. Only an error on a text still awaited fails the post.

SuggestionRepository.finish clears what is still awaited. It changes nothing when its run_id is no longer the post's.

If a save fails, say on a full disk, the run tries to mark the post failed. If that fails too, the post stays writing until the next start.

## Publishing

ConfirmedPostPublisher.publish (Posting) first refuses other photos, as today. Then it calls TextRepository.saveConfirmed for each confirmed text, and TextRepository.endReview. All of this runs with no await, so no answer can slip in.

- A confirmed text that differs from the stored one counts as typed. So a suggestion that came after the page was drawn is replaced by what the user saw.
- TextRepository.endReview turns suggested into reviewed, clears is_awaited, the review and what undo would bring back, and makes the post idle.

## Undoing

TextRepository.undo takes each text that is still suggested and has a previous one. It puts that text and origin back. is_to_review goes back to was_to_review when every text the run wrote went back, and stays otherwise.

- SuggestionRepository.begin clears the previous texts, except for "Try again", which goes on with the run before it.
- It does nothing while Mistral writes, and the page hides the button then.

## What The Queue Joins Onto

- Approving calls TextRepository.endReview, in one go with putting the group in the Queue.
- "Suggest another" and "Try again" arrive at SuggestionController.suggest, the one place that would take an approval back.
- Posting times are two more names in the setting table, so they need no migration.
