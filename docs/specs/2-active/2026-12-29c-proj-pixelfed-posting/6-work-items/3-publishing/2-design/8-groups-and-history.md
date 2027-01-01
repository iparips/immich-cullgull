---
created: 2027-01-02
updated: 2027-01-02
---

# Which Posts Are Groups, And Which Are History

PostSorter (Posting, new) decides, from the posts and their deliveries. A delivery is one post on one platform.

| Saved state           | Where the post shows                                      |
|-----------------------|-----------------------------------------------------------|
| None, or failed       | Groups, while the album holds a photo or a video of it    |
| publishing or unknown | Groups, even when the album holds nothing of it           |
| published             | The History, even when the album holds nothing of it      |

- A refresh changes the photos of every post as before, whatever its state. What was sent is kept apart, with the attempt that sent it.
- A photo was published when the attempt that made a post uploaded it. So one left behind by the server's limit never was.
- Photos found under a published post's tag that its attempt did not upload are those "not posted". PostSorter counts them each time, so nothing has to be stored.
- A tag of a published post, or one below it, no longer stops another group. PostSorter takes it out of each photo's other tags.

## Photos That Went Out Before

GroupViewBuilder (Posting, new) gives each photo of a group its earlier posts: every published post whose attempt uploaded that photo, by its ID in Immich. The newest comes first. A post made from another account counts too, since its link still works.

## The Pictures Of The History

Each upload is saved with its picture key, which names the exact file that was sent.

- A refresh deletes the prepared files no group uses. It now also keeps those of every post that is publishing, unknown or published.
- The server gives the picture from that file alone. It never makes one again, since the photo may have been edited or deleted in Immich after it went out.
- When the file is gone, say because the folder was deleted, the page says so in the picture's place.
- A file is at most the server's size limit, and usually far smaller. They add up over the years, and deleting the folder is always safe.

## While A Post Is Publishing Or Unknown

- Saving its caption, alt text or order is refused with 409: "This post can no longer be changed here."
- A failed post can be changed again. Publishing it again sends what it then holds.
- When such a post is found after all, the History shows the caption and pictures of the attempt that made it, not what Immich or the database hold by then.
