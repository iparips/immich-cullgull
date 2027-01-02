---
created: 2026-12-29
updated: 2027-01-02
---

# Never Posting Twice

Only one request can make a post: POST /api/v1/statuses. Every rule here is about being sure of its fate before it is sent again. None needs the page to be open.

## Table of Contents

1. [What Is Saved Around Each Request](#what-is-saved-around-each-request)
2. [What Each State Means After A Crash](#what-each-state-means-after-a-crash)
3. [What An Answer To The Final Request Means](#what-an-answer-to-the-final-request-means)
4. [Looking For A Lost Post](#looking-for-a-lost-post)
5. [Why Publishing Again Is Safe](#why-publishing-again-is-safe)
6. [What The Schedule Uses](#what-the-schedule-uses)

## What Is Saved Around Each Request

Each save is a committed transaction with full syncs, and the next request waits for it. A save that fails stops the attempt before the request.

| Step                                 | Saved before it                                                                                         | Saved after it                                                            |
|--------------------------------------|---------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Prepare the photos, read the account | State publishing. A new attempt: its time, account, caption. The post's Idempotency-Key, made only once | Nothing                                                                   |
| Upload each photo                    | Nothing more                                                                                            | Its media ID, asset ID, alt text, time, and if it is edited               |
| Make the post, POST /api/v1/statuses | create_sent_at on the attempt                                                                           | State published, with the post's ID, link and time. Or failed, or unknown |

The move to publishing is one SQL statement that succeeds only from no state or from failed. A double click, a second tab, or the schedule at the same moment therefore finds nothing to start.

## What Each State Means After A Crash

| Saved state                      | What is certain                                                  | What happens at the next start           |
|----------------------------------|------------------------------------------------------------------|------------------------------------------|
| None                             | Never sent                                                       | Nothing. It can be published             |
| publishing, create_sent_at empty | No post was made. Some uploads may exist, which Pixelfed deletes | Becomes unknown, and is looked for       |
| publishing, create_sent_at set   | A post may exist                                                 | Becomes unknown, and is looked for       |
| unknown                          | A post may exist                                                 | Is looked for                            |
| failed                           | No post exists: the server refused, or the look found none       | Nothing. It can be published again       |
| published                        | The post exists                                                  | Nothing. It can never be published again |

The second row is safe to publish again, but the requirements call any interrupted post unknown. Its look settles it without the ten minutes' wait below.

A crash after Pixelfed made the post, but before that was saved, leaves the third row. The look then finds the post.

## What An Answer To The Final Request Means

| Answer                                        | Becomes   | Why                                                                                        |
|-----------------------------------------------|-----------|--------------------------------------------------------------------------------------------|
| 2xx with a post ID                            | published | Its media IDs say which attempt made it                                                    |
| 4xx, but not 408 or 409                       | failed    | Every such answer in the source comes before the post becomes visible                      |
| 409                                           | unknown   | An earlier request with this key is still running                                          |
| 408, 5xx, a redirect, no answer in 90 seconds | unknown   | The server may have gone on working                                                        |
| 2xx without a post ID                         | unknown   | Pixelfed answers an empty list, and makes nothing, for an account it has never seen active |

Reading the account first marks it active, so the last row should not occur. It also catches a withdrawn token before any upload.

Before the final request, any failure gives failed. An uncertain upload does no harm, as an upload is not a post.

## Looking For A Lost Post

UnknownPostChecker (Posting, new) looks once when a post becomes unknown, once at each start, on "Check again", and at each retry of a posting time. It takes step 1, and LostPostFinder (Posting, new) the rest.

1. The account connected must be the one the last attempt used, by its server and its ID. Otherwise the look cannot be made.
2. Read the account's posts, newest first, 40 at a time. A post holding any media ID that any attempt uploaded is the one: published.
3. Stop at an empty page, or at a post made more than a day before the first attempt. The day allows for clocks that differ. After 25 pages, give up unsure.
4. Not found, and the final request went out less than ten minutes before the look: unsure, as Pixelfed may still be making it.
5. Not found, and the last attempt's first upload is under 1 hour 50 minutes old: ask for it with GET /api/v1/media/ID. Pixelfed returns an upload only while no post uses it. A 404 means a post took it, even if the list does not show one: unsure.
6. Otherwise it is absent: failed, with "Pixelfed does not have this post. You can publish it again."

Steps 4 and 5 apply only when the final request was sent. After 1 hour 50 minutes step 5 proves nothing, since Pixelfed deletes unused uploads from two hours on. The list then decides alone.

A page of posts counts as read only when each post in it has an ID, and a list of photos that all have one. Anything else is an error. Leaving such a post out could make the one that is looked for seem absent.

Under ten minutes, the time to check again is ten minutes after the final request, rounded up to a whole minute. The page adds it, in its own zone: "Check again after {moment}."

Unsure, or an error from any request, leaves the post unknown:

| Case                        | The page says, before "Check again"                                         |
|-----------------------------|-----------------------------------------------------------------------------|
| Another account, or none    | This went to @{username} on {host}. Connect that account, then check again. |
| Access unreadable, or a 401 | Connect @{username} on {host} again, then check again.                      |
| Under ten minutes           | Pixelfed may still be making it.                                            |
| Upload taken                | Pixelfed has used the photos, but shows no post yet. Check again later.     |
| Over 25 pages of posts      | Could not check. More than 1,000 newer posts would have to be read.         |
| An error from a request     | Could not check. {the error's own message}                                  |

## Why Publishing Again Is Safe

- The look must have ended in absent, which rules out a post that exists.
- The Idempotency-Key is the same for every attempt of a post. If an earlier request finished without Cullgull hearing, within the hour, Pixelfed answers the new one with that post, and Cullgull records it.
- Photos are uploaded again each time. Old uploads may be gone, and the alt text may have changed.
- Every attempt's media IDs are kept, so a later look finds a post from any of them.

The key is a third guard, never the only one. A server older than the versions checked ignores it.

### The Gap That Is Left

Pixelfed remembers a running request's key for 60 seconds, and the finished post's for an hour. A request that runs longer than a minute is therefore not covered by the key until it ends.

The ten minutes' wait covers it instead. Two posts could follow only if Pixelfed spent more than ten minutes on one request, had not yet attached a photo when Cullgull looked, and the user or the schedule then published again. That request only writes a few rows and queues the rest, so it normally takes seconds. The price of the wait is that a post Pixelfed never made can be published again ten minutes later, not at once.

## What The Schedule Uses

[Queue and schedule](../../6-queue-and-schedule/index.md) calls PostPublisher.start (Posting) with a post's ID and the posting time, after reading the album again.

- It throws PostingRefusal (Posting) when the group cannot go. Nothing was sent, and no state is saved. PublishRefusal (Posting) says whether the access or the group is why.
- DeliveryRepository.begin (Posting) refuses a second group for one posting time. [One Group For Each Posting Time](../../6-queue-and-schedule/2-design/03-one-group-per-time.md) says what else rests on it.
- A failed post keeps whose fault it was, which decides if the schedule tries again.
- PublishStarted.finished (Posting) settles once the attempt is over, and the look after it. The post's state then says how it ended.
