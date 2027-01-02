---
created: 2026-12-29
updated: 2027-01-02
---

# Unit Tests: Pixelfed Client

All test files are in src/posting/pixelfed/posts/tests.

## RemotePost.read

Test file: remote-post.test.ts

```text
post with two media attachments: gives its ID, link, time and their IDs as text
empty list, null, or a post with no ID: null
link that is not http or https: gives the server's address
time that cannot be read: gives null
no list of photos, or a photo with no ID: gives null for their IDs
```

## MediaUploader.upload

Test file: media-uploader.test.ts

```text
photo with alt text
  sends the file as a JPEG under its name, and the text as its description, and returns the media ID
photo with blank alt text
  sends no description
answer without an ID
  throws PixelfedError
```

## PostCreator.create

Test file: post-creator.test.ts

```text
2xx with an ID: PostCreated
4xx but 408 and 409: PostRefused
anything else: AnswerLost
```

```text
sends the caption, the media IDs in order, public visibility and the key
answer holds a post
  created
status 400, 401, 403, 404, 422 and 429
  refused, with the server's words
status 408, 409, 500, 502 and 302
  lost, naming the status
no answer
  lost, with "no answer"
2xx holding an empty list, or no JSON
  lost, with "no post in the answer"
whatever the answer
  sends one request only
```

## RecentPostReader.readPage

Test file: recent-post-reader.test.ts

```text
no beforeId: asks for the newest 40 of that account
beforeId given: asks for those before it
answer is no list: throws PixelfedError
post in the list without an ID, or with a photo that has none: throws PixelfedError
post in the list with no photo: is kept
```

## UploadChecker.isUnused

Test file: upload-checker.test.ts

```text
200 or 206: true
404: false
401: throws
2xx holding no ID, such as an empty list: throws PixelfedError
```
