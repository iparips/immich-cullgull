---
created: 2027-01-02
updated: 2027-01-02
---

# Reading and Tagging

## Table of Contents

1. [What A Refresh Also Keeps](#what-a-refresh-also-keeps)
2. [What Immich Does](#what-immich-does)
3. [The Four Changes](#the-four-changes)
4. [When It Stops Half-Way](#when-it-stops-half-way)
5. [What The Page Is Told](#what-the-page-is-told)
6. [Undo](#undo)
7. [The Tag And Its Pattern](#the-tag-and-its-pattern)
8. [Room For Publishing](#room-for-publishing)

## What A Refresh Also Keeps

- GroupReader.readGroups (Posting) also reads every photo of the album, with AlbumReader.readPhotos (Shared). Videos are dropped.
- AlbumPhotoRepository (Posting, new) keeps them in a table of its own, which each read replaces. Each row holds the shared Photo as JSON, since the grid needs all of it and no query looks inside.
- LoosePhotoReader (Posting, new) says which are loose: those in no group that is listed. The page and the check before tagging both ask it, so they cannot disagree.
- Loading the page still reads the database alone. After the upgrade the table is empty, so Ungrouped asks for a "Refresh".

AlbumImporter (Posting, new) takes reading and saving out of GroupRefresher (Posting), which keeps the limits. Grouping can then read the album again without asking Pixelfed for anything. It does one import at a time, so a slow refresh cannot write over what a later grouping found.

Prepared photos are cleaned up on "Refresh" alone, as today. A grouping leaves files that the next refresh removes.

## What Immich Does

Read in the source of Immich v4.0.1. v3.4.3 does the same.

| Call                                   | Permission | What it does                                                                                                |
|----------------------------------------|------------|-------------------------------------------------------------------------------------------------------------|
| PUT /api/tags, with the full name      | tag.create | Makes the tag and those above it. Gives the one there is when it exists                                     |
| PUT /api/tags/{id}/assets, with IDs    | tag.asset  | Answers 200 with an entry per photo: success, duplicate (had it already) or no_permission (not this user's) |
| DELETE /api/tags/{id}/assets, the same | tag.asset  | An entry per photo: success or not_found. Takes off that tag alone, not those below it                      |
| GET /api/tags                          | tag.read   | Every tag of the user                                                                                       |

- A missing permission gives 403, with the message "Missing required permission: tag.create".
- asset.update is not needed. Immich checks that the user owns the photo, and the key needs only tag.asset.
- All photos are tagged in one database statement. Immich then updates each photo's record, so an error can still come after every photo has its tag.
- An empty tag stays. Immich deletes it only when somebody runs its Tag Cleanup job.

## The Four Changes

GroupChanger (Posting, new) has one method for each. Each checks first against what the last read saved, and throws PostingRefusal (Posting) with nothing changed.

| Change       | Tag                                       | Refused before tagging when                                                      |
|--------------|-------------------------------------------|----------------------------------------------------------------------------------|
| Make a group | Made, then put on the photos              | The tag does not fit the pattern, a listed group has it, or a photo is not loose |
| Add to one   | The group's, put on the photos            | The group is not listed, or a photo is not loose                                 |
| Undo         | The group's alone, taken off those photos | There is no such post                                                            |
| Take out     | The group's and every tag below it        | A photo is not in the group                                                      |

For a new group, PostRepository.savePost (Posting, new) writes the post and its title before Immich is asked. PostRepository.listPosts (Posting) leaves out a post with no photo in the album, so a failure leaves nothing to see. A tag used before keeps its post, so its caption and alt text come back, per [D12](../1-requirements/3-decisions.md).

GroupTagger (Posting, new) finds a tag by its full name on each call, since an ID goes stale.

## When It Stops Half-Way

One rule covers every case: whatever Immich answered, AlbumImporter.importAfter (Posting, new) reads the album again and saves what is there. Nothing is guessed, and nothing is rolled back.

| What happens                                      | In Immich                 | On the page                                                    | Undo                                 |
|---------------------------------------------------|---------------------------|----------------------------------------------------------------|--------------------------------------|
| tag.create is missing                             | Nothing                   | Photos stay under Ungrouped, and the message names it          | No                                   |
| The tag is made, then tag.asset is missing        | An empty tag              | The same, naming tag.asset                                     | No                                   |
| Immich refuses some photos                        | The others have the tag   | The others are grouped, and the message names the refused ones | For the others                       |
| Immich stops answering, or fails, while tagging   | All, some or none have it | Those that have it are grouped, and the message says so        | No: nobody knows which had it before |
| Tagging works, and the album cannot be read again | All have the tag          | Photos still look loose. The message says to press "Refresh"   | Yes                                  |
| Both fail                                         | Unknown                   | As before, with the failure, and to press "Refresh"            | No                                   |
| Cullgull stops in between                         | All, some or none have it | The next "Refresh" shows it                                    | No: the page was told nothing        |

Grouping again what was left is always safe: a photo that has the tag counts as duplicate. While the page is out of date, the server answers by the last read, and a photo Immich already has in the group is only tagged again.

## What The Page Is Told

Each route answers 200 with a GroupingAnswer (Posting, new), even when Immich failed, since the page needs the new view either way. TaggingProblem.describe (Posting, new) writes its problem from these sentences, joined by a space:

| When                        | The sentence                                                                                         |
|-----------------------------|------------------------------------------------------------------------------------------------------|
| 403                         | The Immich key for posting lacks {tag.create}. Add it to the key in Immich, or tag the photos there. |
| Another failure             | {Immich's error}. Some photos may have changed all the same.                                         |
| Photos refused              | Immich refused {2 photos}: {a.jpg, b.jpg}. They may belong to another user.                          |
| The same, for more than 3   | Immich refused {5 photos}: {a.jpg, b.jpg, c.jpg} and 2 more. They may belong to another user.        |
| Nothing changed, no failure | Immich had nothing to change.                                                                        |
| The album was not read      | The album could not be read again. Press "Refresh" to see what Immich holds.                         |

- The permission is the word after "permission:" in ImmichError.reason (Shared). Without one, the sentence says "tag.create or tag.asset".
- A refusal before tagging is a 409, and a fault in Cullgull a 500, both as today. Neither changes the view.

## Undo

- The answer to making or adding holds changedIds: the photos Immich answered success for. A photo answered duplicate had the tag before, so it is not among them.
- The page keeps the post's ID and those IDs, in this tab only. "Undo" sends them back, and only that exact tag comes off only those photos.
- A making, an adding, a taking out or an Undo replaces or clears what is kept. So does a reload.
- A post stays in the database after its last photo leaves, so its text survives Undo.

## The Tag And Its Pattern

TagPattern (Posting) in src/posting/rules stays the one place that knows the shape. It gains making a slug, a full tag from a slug, and whether a tag fits. The page builds one TagPattern, in App (Posting), and passes it down. The server has the one that PostServicesFactory (Posting) builds. So [Settings](../../4-settings/index.md) has two places to give it the user's own shape.

TitleSlug.build (Posting, new) turns "Café  del/Mar!" into cafe-del-mar. Tried in Node 24 and Bun 1.3:

1. Lower case, then Unicode's NFD form, which splits an accent from its letter.
2. Marks that follow a Latin letter are dropped. Those of other scripts stay, since in Hindi they are vowels.
3. NFC puts the rest together again.
4. Each run of anything but letters, marks and numbers becomes one hyphen, and hyphens at the ends go.

Letters that are not an accent on another, such as ø and ß, stay. The year and month are those of the newest photo in the browser's time zone, as in the month headings.

## Room For Publishing

Publishing merges second. These are the places it adds to, and nothing is built for it here:

- LoosePhotoReader.listPhotos (Posting, new) is where a photo with only a published tag becomes loose.
- GroupingChecker (Posting, new) is where a published group refuses photos and its slug.
- GroupChanger.makeGroup and addPhotos (Posting, new) are where an old tag comes off.
- GroupingMenu and GroupDialog (Posting, new) get the groups to offer as a list, which can be shortened.
