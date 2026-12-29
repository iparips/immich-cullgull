---
created: 2026-12-29
updated: 2026-12-29
---

# Post tagged photos to Pixelfed by hand

## Motivation

Cullgull is to post photos from Immich to Pixelfed and Instagram on a schedule. This is the first part that posts anything. It proves the sign-in, the image preparation and the protection against double posts, with a person pressing the button each time.

Pixelfed comes first because it takes uploads directly, while Instagram needs each photo at a public address.

## In Scope

### The Posts page

- It opens at http://posts.cullgull.localhost, on the computer Cullgull runs on and nowhere else. It is laid out for a desktop browser, and has no login, per [D1](2-decisions.md).
- It has its own address, so neither page can read what the other saved in the browser. Neither address serves the other's page or requests.
- It refuses changes asked for by other websites, as the culling page does. The return from Pixelfed's sign-in connects an account only when the user started that sign-in here.
- It is off until .env holds POSTING_IMMICH_API_KEY, an Immich key made for posting. Without it, Cullgull runs as it does today.
- That key needs only album.read, asset.read, asset.view and tag.read. It cannot delete or change a photo.

### Connecting Pixelfed

- The user types their server's address, approves access on that server, and returns to the Posts page. It then shows the username, the server and the day access expires.
- If the server refuses Cullgull as an app, or holds it for review, the page shows that and what the server said.
- One account at a time. Connecting again replaces it, and keeps the history.
- In the last 14 days before access expires, and once it has expired, the page asks the user to connect again.

### Choosing what to post

- The user picks one Immich album as the source. Photos outside it are never posted, even when tagged.
- Each Immich tag under post/, such as post/lisbon-trams, is one group. Its photos in the album show in the order they were taken.
- "Refresh" reads the album again. The user tags photos in Immich or Lightroom.
- A tag makes one post, ever. Once published, its group moves to the history.
- A group cannot be published while it holds a video, or a photo that also has another post/ tag. The page names the photo and the reason.

### Writing and publishing

- The user types a caption, which is required, and alt text for each photo, which is optional unless the account's own Pixelfed settings require it. Both are saved as typed, and survive a reload.
- The page reads the server's own limits, and shows how many characters are left. It will not publish text over a limit.
- When a group holds more photos than the server takes, the page marks which will go, the first in order, before the user publishes.
- The page shows each photo as it will be sent. Saving a picture from the page gives the exact file.
- "Publish" asks once for confirmation, naming the account, then shows progress.

### Preparing the photos

- Each is made from Immich's preview, not the original. A preview exists for every photo, HEIC and raw included, and is larger than Pixelfed shows.
- Each is sent as an upright sRGB JPEG within the server's size limit, with any edit made in Immich included.
- Camera, lens, aperture, shutter, ISO and focal length are written into the file from Immich's record of the photo. Nothing else is, so place, capture time, serial numbers and names never leave.
- A copyright notice is not sent, since Immich does not report it. The rest follows the idea's [metadata policy](../../../1-ideas/2026-12-29-idea-photo-cross-posting/5-errors-and-security.md#metadata-policy).

### Failures and double posts

- A refusal by the server marks the post failed, with the server's message, and the user can press "Publish" again.
- When the answer to the final request is lost, or Cullgull stops midway, the post is marked unknown, not failed.
- An unknown post cannot be published again until Cullgull has looked for its photos in the account's recent posts. Found, it becomes published. Absent, it can be published again.
- If that look fails, the post stays unknown, and the page offers "Check again". A missed post is better than a double one.

### History

Each post keeps its status, time, caption, link and last error. It outlasts rebuilding the container.

### Keeping tokens safe

- The access token and the app's secret are encrypted on disk. The encryption key is a separate file outside the state folder, which `make start` creates when it is missing. Git ignores both.
- If the key file is lost, the page asks the user to connect again, and keeps the history.
- Logs hold IDs, statuses and error codes only. A server's own message shows on the page, and is not logged.

### Code and docs

- All new code is in src/posting, or in src/shared where culling uses it too.
- A new page in docs/user covers posting. README.md gains the new key's permissions, and says what is sent to Pixelfed.

## Out of Scope

These belong to later milestones of the [posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md):

- Tailscale, and the login it brings
- The inbox, tagging or describing photos on the Posts page, and captions written by Mistral
- The schedule, automatic retries, phone alerts and renewing access without the user
- Instagram, and a link from the culling page

## References

### Task

- [Milestones of the posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md) - open first: this is the third
- src/main.ts - open for how the only server starts, and what posting must be added to
- src/shared/immich/index.ts - open for what posting can already read. TagRepository (Immich) knows one tag by its full name, so finding every tag under post/ is new
- src/culling/server/request-guard.ts - open when guarding the new address. It is on the culling side, so posting cannot import it where it is
- compose.yaml and Makefile - open when adding the key file and the address. Port 80 on the computer already leads to port 2285 in the container, so both names arrive at one port

### Project

- [Pixelfed facts](4-pixelfed-facts.md) - open for every request to the server
- [Data model of the posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/4-architecture.md#7-data-model) - open when choosing what to store, since the schedule and Instagram build on it. Its Parts section describes the page once Tailscale is in
