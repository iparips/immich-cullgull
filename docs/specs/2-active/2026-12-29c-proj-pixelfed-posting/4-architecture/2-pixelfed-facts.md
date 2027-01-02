---
created: 2026-12-29
updated: 2027-01-02
---

# Pixelfed Facts

Checked on 29 December 2026 against the source of v0.15.2, the latest stable release, and v0.16.0-beta1, which pixelfed.social ran that day. The [developer docs](https://developers.pixelfed.org/api/authentication) were read too. Nothing was sent to a real account.

On 1 January 2027 pixelfed.social reported 0.16.0-beta.2, with the same limits of 2,000 characters and 20 photos. Its source has no tag yet, so it was not read.

All of this holds in both versions read, except where the last section says otherwise.

## Requests

| Step                  | Request                                 | Worth knowing                                                                                          |
|-----------------------|-----------------------------------------|--------------------------------------------------------------------------------------------------------|
| Register with server  | POST /api/v1/apps                       | No account needed. Returns a client ID and secret for that server only                                 |
| Ask for access        | GET /oauth/authorize                    | Scopes read and write are enough. The docs do not mention state or PKCE                                |
| Get the token         | POST /oauth/token                       | Lasts 365 days by default, and the server can change it. expires_in says how long                      |
| Read the limits       | GET /api/v2/instance                    | No token needed. Under configuration: statuses.max_characters, max_media_attachments, image_size_limit |
| Read alt text's limit | GET /api/v2.1/config                    | limits.media.max_alt_text_length, 1,000 by default                                                     |
| Upload a photo        | POST /api/v2/media                      | Fields file and description, the alt text. Answers 202 before it has finished shrinking the photo      |
| Create the post       | POST /api/v1/statuses                   | Fields status, media_ids and visibility. Photos keep the order of media_ids                            |
| Find a lost post      | GET /api/v1/accounts/ID/statuses        | Lists the account's own recent posts, with their media                                                 |
| Ask for an upload     | GET /api/v1/media/ID                    | Answers only while no post uses the upload, and 404 after                                              |
| Read the account      | GET /api/v1/accounts/verify_credentials | Gives the ID and username, and marks the account active                                                |
| Read trending tags    | GET /api/v1.1/discover/posts/hashtags   | Needs the token. See [Trending Tags](#trending-tags)                                                   |

A refusal words its reason in one of three fields. The sign-in requests use error_description, a refused registration puts a sentence in error, and most others use message.

## Limits Differ Between Servers

- The defaults are 500 characters, 4 photos and 15 MB a photo.
- The largest public server, pixelfed.social, reported 2,000 characters and 20 photos on the same day. Never build a limit in.
- Characters are counted by code point.
- The server strips anything that looks like an HTML tag from a caption, without saying so.

## Repeated Posts

- An Idempotency-Key header on the create request is in the [source](https://github.com/pixelfed/pixelfed/blob/v0.15.2/app/Http/Controllers/Api/ApiV1Controller.php), but not in the docs.
- For an hour after a post is made, the same key returns that post instead of making another. While the first request is still running, for up to 60 seconds, it answers 409. A request slower than that is no longer protected until it ends.
- After that hour the key protects nothing, so finding the photos in recent posts must come first.
- An account the server has never seen active gets an empty list with status 200 from the upload and create requests, and nothing is made. Reading the account first avoids that.
- A photo joins one post only. Creating a second post from the same media_ids is refused, which is a further guard while a retry can reuse them.
- The server deletes an upload that no post has used after about 2 hours. A later retry must upload again, so by then only the look through recent posts guards against a double.

## Trending Tags

Read in the source of both versions on 2 January 2027.

- The answer is a list, most used first. Each item has hashtag, the name without #, and total, how many posts used it.
- It holds 20 tags from the last 14 days, and is made again every 12 hours. The server can change all three.
- Tags that the server's administrator banned, marked sensitive or kept from trending are left out.
- GET /api/v1/trends, which Mastodon uses, always answers an empty list.

## Photos

- The server shrinks a photo to fit 1920 by 1080, 1080 by 1350 for a portrait, or 1080 by 1080 for a square. It compresses it again, and keeps its colour profile.
- It does not enforce the image_matrix_limit it reports.

## New In v0.16.0-beta1

- Registering an app can fail, or succeed on hold. The server's administrator can close registration, block an app, or require a review first. The defaults are open, with no review.
- The answer does not say that an app is on hold. Such an app cannot sign anyone in yet: its approval page answers 403, and POST /oauth/token answers invalid_client.
- An account can require alt text, a choice in its own media settings. Creating a post with a photo that has none then answers 422 with a message saying so.
- The server shows camera, lens and exposure on a post, read from the uploaded file. It would also show the capture time, which the metadata policy removes.
