---
created: 2026-12-29
updated: 2027-01-02
---

# Requirements: Posting to Pixelfed

What holds for every feature. [2-feature-map.md](2-feature-map.md) says which feature does what, and each feature's own requirements say how. The [motivation](../1-motivation/1-motivation.md) says why.

## In Scope

From an album in Immich to posts on one Pixelfed account: grouping photos, writing their text, and publishing each group once, by hand or on a schedule.

### The Posts page

- It opens at http://posts.cullgull.localhost, on the computer Cullgull runs on and nowhere else. It is laid out for a desktop browser, and has no login, per [D1](4-decisions.md).
- It has its own address, so neither page can read what the other saved in the browser. Neither address serves the other's page or requests.
- It refuses changes asked for by other websites, as the culling page does.
- Once every feature is built it has six pages: Inbox, Ungrouped, Groups, Queue, History and Settings.
- Problems show where they happen, on the group or the setting they concern. The Inbox gathers them in one list once it is built, and is never the only place that holds one.
- Culling works the same whether the Posts page is set up or not.

### Groups

- One Immich album is the source. Photos outside it are never posted, even when tagged.
- One tag in Immich makes one group, and one post. The tag's shape is a pattern, cullgull/{year}-{month}/{title} until the user can change it.
- A group's photos in the album go out in the order they were taken, or in the order the user saved with "Reorder" on the group's page. Photos that join after that go last.
- A tag makes one post, ever. Once published, its group moves to the History, and photos given that tag later are not posted.
- Groups lists every group that is neither queued nor published. One that failed, or whose result is unknown, stays there with its reason. A queued one keeps its place in the Queue while Cullgull tries again. The Queue lists the approved ones, and the History the published ones.
- A group cannot be published while it holds a photo that is in another unpublished group too. The page names the photo and the reason.
- A photo that was already published can go out again in another group. That group's page says so on the photo, with the date of each earlier post and a link to it. It does not stop the group.
- Videos are left out for now. A tagged one does not stop its group.

### Approval

Nothing is published before the user approves its text, by pressing "Publish now" or "Approve for publication", per [D7](4-decisions.md).

### Privacy of the photos

No photo file leaves Cullgull with its place, capture time, serial numbers or people's names in it, whether it goes to Pixelfed or to Mistral. Mistral also gets the descriptions the user gave the photos in Immich, which may name a place or a person. Pixelfed gets only the text the user approved. [Groups and captions](../6-work-items/2-groups-and-captions/1-requirements/1-requirements.md#preparing-the-photos) says how each is prepared.

### Dates and times

Every date and time on the Posts page names its time zone, past or future, per [D8](4-decisions.md). An example is Fri 1 January 2027, 18:00 Europe/Paris (UTC+1).

- This covers when a group would go out or will go out, when one was published or failed, when to check again, and when access expires. Messages in the Inbox and the History follow it too.
- The hours from UTC are those of that date, so they change with daylight saving. They also tell apart the two times a clock shows the same hour.
- Times show in the zone saved in Settings, or in the browser's until one is saved. They never follow the container's clock.
- Changing the zone shows past times in the new one. The moment itself is kept, so nothing in the History changes but how it is written.
- A line about the posting times as a whole, such as "Monday, Wednesday and Friday at 18:00", names the zone without the hours from UTC. So does a day on its own, such as the day access expires.

### Keeping tokens safe

- The access token and the app's secret are encrypted on disk. So is the Immich key, once Settings moves it there from .env.
- The encryption key is a separate file outside the state folder, which `make start` creates when it is missing. Git ignores both.
- If the key file is lost, the page asks the user to connect again, and to save again an Immich key it held. It keeps the history.
- Logs hold IDs, statuses and error codes only. A server's own message shows on the page, and is not logged.

### Code and docs

- All new code is in src/posting, or in src/shared where culling uses it too.
- docs/user/posting covers posting, and grows with each part. README.md gains the new key's permissions, and says what is sent to Pixelfed.

## Out of Scope

These belong to later milestones of the [posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md):

- Tailscale, and the login it brings
- Phone alerts, and renewing access without the user
- Instagram, and a link from the culling page
- Writing photo descriptions in Cullgull. Mistral uses those already in Immich, and no group needs one

No milestone plans these:

- Posting videos
- Using the Posts page from the phone
- Changing or deleting a post on Pixelfed, and reading its comments and likes

## References

### Task

- [Milestones of the posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/6-milestones-and-risks.md) - open first: this is the third
- src/main.ts - open for how the posting server starts beside culling's, and why it needs the key in .env today
- src/shared/immich/index.ts - open for what posting can already read. TagRepository (Immich) knows one tag by its full name, so finding every tag that matches the pattern is new
- src/shared/server/request-guard.ts - open when adding a request that changes something. Both servers use it
- compose.yaml and Makefile - open when the container needs a new file or setting. They already make and mount the key file, and both addresses arrive at one port

### Project

- [Pixelfed facts](../4-architecture/2-pixelfed-facts.md) - open for every request to the server
- [Data model of the posting idea](../../../1-ideas/2026-12-29-idea-photo-cross-posting/4-architecture.md#7-data-model) - open when choosing what to store, since Instagram builds on it. Its Parts section describes the page once Tailscale is in
