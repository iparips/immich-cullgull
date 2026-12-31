---
created: 2026-12-29
updated: 2026-12-31
---

# 4. Functional Requirements

"Publisher" is the new posting part of Cullgull. "Slot" is a scheduled posting time.

## Accounts and Settings

| ID | Requirement       | Accepted when                                                                                                     |
|----|-------------------|-------------------------------------------------------------------------------------------------------------------|
| F1 | Connect accounts  | OAuth connects one Pixelfed and one Instagram account, and the page shows each username and expiry date           |
| F2 | Keep tokens alive | Tokens refresh automatically. If one has under 14 days left, the page shows a warning and one phone alert is sent |
| F3 | Choose the source | One Immich album is the source. Photos outside it are never posted, even when tagged                              |
| F4 | Set the schedule  | One or more days of the week, a time and a time zone. At most one post goes out per slot                          |
| F5 | Pause             | While paused, no slot publishes anything                                                                          |

## Queueing and Drafting

| ID  | Requirement            | Accepted when                                                                                                                                            |
|-----|------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------|
| F6  | Show an inbox          | A photo added to the album appears within 15 minutes if it has no post tag, or if no photo in its group has a description. It leaves once both are fixed |
| F7  | Group by tag           | Each tag that matches the pattern set in Settings makes one post, in capture order. A photo with two post tags holds both posts with an error            |
| F8  | Approve first          | A post goes out only once approved, into the queue or with "Publish now". A change to its photos takes the approval back                                 |
| F9  | Draft text             | Mistral combines the photo descriptions into one caption with hashtags, and writes alt text per photo                                                    |
| F10 | Add no facts           | The prompt forbids places, names and dates that are not in the descriptions                                                                              |
| F11 | Preview and edit       | The page shows each platform's images, caption and alt text. An edit can apply to both platforms or one                                                  |
| F12 | Keep edits             | A later redraft never overwrites edited text                                                                                                             |
| F22 | Group in the inbox     | Grouping 3 selected photos gives them one post tag in Immich. A photo can join an unpublished group, leave one, or be a post alone                       |
| F23 | Describe in the inbox  | A description typed beside a photo is saved to Immich, and is there after a reload                                                                       |
| F24 | Hold incomplete posts  | A group with no description is never published                                                                                                           |
| F25 | Alert on an empty slot | If a slot arrives with nothing ready but photos in the inbox, one phone alert is sent                                                                    |
| F26 | Move on automatically  | A group with a post tag and a description moves from inbox to drafting with no click, wherever the details were added. Losing either moves it back       |

### Stages of a Post

| Stage    | Means                                                                    | Moves on when                             |
|----------|--------------------------------------------------------------------------|-------------------------------------------|
| Inbox    | A group tag or description is missing                                    | Both are present                          |
| Drafting | Mistral is writing the caption and alt text                              | The text is written and passes the checks |
| Waiting  | Drafted, and open to review and edits                                    | The user approves it                      |
| Ready    | In the queue for a slot, in the order the user chose, and still editable | Its slot arrives                          |
| Done     | Every platform has published or finally failed                           | -                                         |

## Images

| ID  | Requirement    | Accepted when                                                                                                   |
|-----|----------------|-----------------------------------------------------------------------------------------------------------------|
| F13 | Convert        | Output is an sRGB JPEG, upright, within the platform's size limits. Immich edits are included                   |
| F14 | Fit Instagram  | Images outside 4:5 to 1.91:1, or unlike the first in a carousel, are padded with white rather than cropped      |
| F15 | Strip metadata | A metadata reader finds only the fields listed as kept in [section 9](5-errors-and-security.md#metadata-policy) |

## Publishing

| ID  | Requirement            | Accepted when                                                                                                       |
|-----|------------------------|---------------------------------------------------------------------------------------------------------------------|
| F16 | Validate first         | Caption, hashtag, format and size checks run at drafting and again at the slot. A failure blocks only that platform |
| F17 | Publish independently  | With Instagram unreachable, the Pixelfed post still succeeds, and the reverse                                       |
| F18 | Retry safely           | Retrying a failed platform never touches one that succeeded, and leaves exactly one post                            |
| F19 | Keep history           | Each post keeps its status, time, final text, link and last error per platform                                      |
| F20 | Catch up once          | After downtime spanning 3 slots, one post goes out, not 3                                                           |
| F21 | Handle too many photos | With 6 photos and a server limit of 4, an alert arrives at drafting. Unless changed, that platform gets the first 4 |
