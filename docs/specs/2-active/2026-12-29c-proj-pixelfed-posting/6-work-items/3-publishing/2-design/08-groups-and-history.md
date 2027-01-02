---
created: 2027-01-02
updated: 2027-01-02
---

# Which Posts Are Groups, And Which Are History

PostSorter (Posting, new) decides, from the posts and their deliveries. A delivery is one post on one platform.

| Saved state           | Where the post shows                                   |
|-----------------------|--------------------------------------------------------|
| None, or failed       | Groups, while the album holds a photo or a video of it |
| publishing or unknown | Groups, even when the album holds nothing of it        |
| published             | The History, even when the album holds nothing of it   |

- A refresh changes the photos of every post as before, whatever its state. What was sent is kept apart, with the attempt that sent it.
- A photo was published when the attempt that made a post uploaded it. So one left behind by the server's limit never was.
- Photos under a published post's tag that no post has sent, and that no other group holds, are those "not posted". PostSorter counts them each time, so nothing has to be stored.
- A tag of a published post, or one below it, no longer stops another group. PostSorter takes it out of each photo's other tags.

## Photos That Went Out Before

GroupViewBuilder (Posting, new) gives each photo of a group its earlier posts: every published post whose attempt uploaded that photo, by its ID in Immich. The newest comes first. A post made from another account counts too, since its link still works.

## Prepared Files

A prepared file is the JPEG that goes to Pixelfed. It is kept from when the group's page first shows it until the post is published.

- PublishedRecorder (Posting, new) saves a post as published, then deletes the prepared files no group uses. That holds for a post that a look found, too.
- A published post is no group, so its files go. A photo that is also in an unpublished group keeps its file.
- A failed or unknown post is still a group, so its files stay for the next attempt.
- AttemptRunner (Posting, new) holds every file in memory before its first request. Deleting files for one post therefore never harms another that is being sent. A file that is missing is made again when it is next asked for.
- When deleting fails, or Cullgull stops before it, the post stays published. The next refresh deletes the files, as it does today.

## The Pictures Of The History

They come from Immich, in its preview size, by the photo's ID.

- Each upload keeps whether the photo was edited in Immich when it was sent, since Immich has to be asked for an edited picture by name.
- A photo edited since may look different from what was sent. The link leads to the post itself.
- When Immich no longer has the photo, or does not answer, the page says so in the picture's place.

## While A Post Is Publishing Or Unknown

- Saving its caption, alt text or order is refused with 409: "This post can no longer be changed here."
- A failed post can be changed again. Publishing it again sends what it then holds.
- When such a post is found after all, the History shows the caption, alt text and choice of photos of the attempt that made it, not what the database holds by then.
