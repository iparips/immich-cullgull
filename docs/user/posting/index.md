# Posting to Pixelfed

The Posts page publishes groups of your photos to Pixelfed, at once or on a schedule. Mistral can write their text for you to correct. It is optional, and works only on the computer Cullgull runs on.

## Setting It Up

1. In Immich, create a second API key with only album.read, asset.read, asset.view, tag.read, tag.create and tag.asset. It can tag photos, but cannot edit or delete one. Without the last two, you tag photos in Immich or Lightroom instead.
2. Set POSTING_IMMICH_API_KEY in .env to that key.
3. Run `make start`, which also creates secrets/posting.key.
4. Open http://posts.cullgull.localhost.

## Connecting Your Account

Type your server's address, such as pixelfed.example, and press "Connect". Approve access on your server, and you return to the Posts page. It shows your username and the day access expires, in the time zone you chose under Settings, or else your browser's, usually a year away.

- From 14 days before that day, the page asks you to connect again.
- Connecting another account replaces the first. If groups are queued, the Queue pauses, so that nothing goes to the new account unasked. Press "Resume" to post them there.
- Some servers review new apps first. The page says so, and an administrator there has to approve Cullgull before you can connect. Press "Connect" again at any time to check. If the administrator deleted Cullgull instead, delete state/posting/posting.sqlite and run `make restart` to register again. This also deletes your captions and alt text, so copy them first. Published groups then show as new, so do not publish them twice.

Anyone using this computer can open the page, since it has no login.

## The Inbox

The page opens on what needs you: access that is ending, photos in no group, and each group that something stops or that has suggested text to review. It also lists a Queue that paused itself or is empty, and a group that left the Queue or could not be sent. A group that is ready and only waits for you to approve or publish it is not listed.

## Choosing What to Post

1. Choose an album under Groups. Photos outside it are never shown, whatever their tags.
2. Open Ungrouped, which shows every photo of the album that is in no group yet. Click the photos of one post, or click the first and hold Shift for the last.
3. Press G and type a title, such as Lisbon trams. Cullgull tags the photos cullgull/2026-12/lisbon-trams in Immich.
4. Open the group from the Inbox or under Groups to write its text, or to correct what Mistral wrote. Once no photo is left under Ungrouped, "Review groups" there leads to them.

- The slug, which is the end of the tag, follows the title as you type. If another group has it, Cullgull adds -2, or the next free number. Type your own slug to replace it. Typing the slug of a group there is adds the photos to that group.
- You can also tag photos in Immich or Lightroom yourself, with cullgull, a year and month, and a title. Then press "Refresh".
- Right-click a photo to add it to a group there is, or to look closer. Press ? to list the keys.
- "Undo", or Z, takes the tag off again. It works for the latest grouping, until you reload the page.
- To take photos out of a group, open its page, click them and press U.
- The title is a label for you, and is not sent. Rename the tag in Immich before publishing if you like. The title and the caption stay.
- A tag you used before brings its caption and alt text back.
- Published photos are left out of Ungrouped. Tick "Show published" to pick one for another group. Its earlier post stays as it is.
- A published group is closed: no photo can join or leave it, and its tag makes no other group.
- If Immich fails half-way, the page shows the photos that did get the tag in their group. Group the others again.
- The month keeps titles apart, so you can post the same subject again in another one. It has to look like 2026-12, but publishing in a later month is fine.
- Photos with another tag under cullgull/, such as cullgull/trams, are in no group. The page says how many there are.
- Tags outside cullgull/ are ignored.
- Archived photos are left out. So are videos, and the page says how many.
- A group cannot be published while one of its photos is in another group that is not published, or has a tag below the title. The page names the photo.
- When a group holds more photos than your server takes, the page marks the ones that will not be sent.

## Changing the Order

1. On a group's page, press "Reorder". A handle appears on each photo.
2. Drag the photos by their handles into the order you want. The arrow keys also move the photo whose handle is selected.
3. Press "Save order". Leaving the page before that keeps the old order.

- "Refresh" keeps your order. Photos that join the group later go last.
- When a group holds more photos than your server takes, the last ones are left out, so the order decides which ones go.

## Writing the Caption

Type a caption, and alt text for each photo. Both are saved as you type. The page counts characters against your own server's limits, which it reads on "Refresh", and lists what would stop the group from being published.

Pixelfed removes anything in a caption that looks like an HTML tag, starting at a < with no space after it.

## Having Mistral Write the Text

Set [MISTRAL_API_KEY](../8-settings-and-saved-data.md) in .env and run `make restart`. Mistral then writes a caption with hashtags, and alt text for each photo that will be sent, for every new group. Mistral charges for each request: one for each photo, and one for the caption.

- It starts when you make a group under Ungrouped, or first open one tagged elsewhere. You can close the page while it writes.
- To write only when you ask, take off the tick under Settings. "Suggest with Mistral" on a group's page works either way.
- Each suggested text has a blue outline until you change it. Approving or publishing ends the review.
- What you type is never replaced by itself. "Suggest another" replaces the caption, and the alt text you did not change. "Undo suggestion" takes that back.
- A group from before this feature gets its text when you open it, if it has none at all.
- If Mistral fails, or Cullgull is stopped while it writes, the page says so. Press "Try again". Nothing is sent again by itself.

The hashtags include those trending on your Pixelfed server that fit the photos. They are read each time a caption is written.

### What Mistral Gets

- The pictures as they will be posted, with no place, date or name in the files.
- The title of the group, or the end of its tag.
- The descriptions your photos have in Immich. They may name a place or a person, and the text may then too, so read it before you publish.
- The alt text of the photos, and its own last text when you ask for another.

## What Is in Each Picture

The page shows each photo as it will be sent. Save one from the page to get the exact file.

- It is made from Immich's preview, with your edits, as an upright sRGB JPEG.
- It holds the camera, lens, aperture, shutter, ISO and focal length, where Immich knows them.
- It holds no place, date, serial number, name or copyright notice.

## Publishing

On a group's page, press "Publish now". Check the account and the number of photos, then press "Publish now" again. You can close the page while it works. Every post is public. To take one back, delete it on Pixelfed.

- A tag makes one post, ever. Once published, the group moves to the History.
- Photos you tag with it later are not posted. Nor are those past the number your server takes. The History says how many there are. They are under Ungrouped. Group them again, and the old tag comes off.
- A photo can go out again in another group. That group's page shows the day of each earlier post, with a link to it.

## Posting on a Schedule

1. Under Settings, tick the days to post on, and choose a time and a time zone.
2. On a group's page, press "Approve for publication". It joins the end of the Queue, and the next group opens.
3. At each posting time the first group in the Queue goes out. The page can be closed.

Your computer has to be awake, and Cullgull running. If it was off, one group goes out when it is back, however many posting times passed.

- Drag a group in the Queue, or use its menu, to change the order. The dates belong to the places, so they follow.
- "Pause" stops the schedule and keeps the order. "Publish now" still works.
- You can go on changing the text and the order of a queued group. If it is next, it waits until you have left it alone for five minutes.
- If its photos change, it leaves the Queue, and its page says why. Approve it again.
- "Suggest another" takes a queued group out of the Queue, since nobody has read the new text. Approve it again.
- A posting time keeps its clock time when daylight saving changes. A time that is skipped that day goes out as the clock jumps, and one that comes twice goes out the first time.

## The History

It holds every published post, with its caption as it was sent, and a link to it on Pixelfed. Its pictures come from Immich, so a photo you delete there is missing here.

## When Publishing Goes Wrong

- Failed: nothing was published, and the group's page says why. Put it right, then press "Publish now" again.
- Unknown: Cullgull did not hear whether the post was made, or was stopped half-way. It looks through your recent posts for the photos. If the post is there, the group moves to the History. If not, you can publish again.

A post stays unknown while Cullgull cannot be sure, since a late post is better than two. Press "Check again" when the page suggests it, usually after ten minutes. Cullgull must be connected to the account the post went to.

If "Check again" keeps saying it is not sure, look at your account on Pixelfed.

At a posting time nobody is there to press a button, so the Queue does this by itself:

- Immich or your server cannot be reached: it tries again after 5 minutes, 30 minutes and 2 hours. Then the group stays first, and goes out at the next posting time.
- Your server refuses the post: the group goes back to Groups with the reason. Nothing else goes out at that time.
- The answer is lost: it looks for the post at the same times, and sends the group again only when it is sure there is none. If it never is, the group goes back to Groups as unknown.
- Access has ended: the Queue pauses until you connect again.

## What Is Kept

| File                         | Holds                                                                                                                                                                                                  | If you delete it                                                               |
|------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| state/posting/posting.sqlite | The account, with its access encrypted, your titles, captions and alt text, who wrote each text, the tick for Mistral, a list of the album's photos, the Queue and your posting times, and the History | You connect again, and published groups show as new. Do not publish them twice |
| secrets/posting.key          | The key to that encryption. Back it up apart from state                                                                                                                                                | `make start` makes a new one, and you connect again                            |
| state/posting/prepared/      | The JPEGs to send, until their post is published                                                                                                                                                       | They are made again when needed                                                |
