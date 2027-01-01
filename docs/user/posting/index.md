# Posting to Pixelfed

The Posts page connects your Pixelfed account. It shows your photos in groups, ready to post. It is optional, and works only on the computer Cullgull runs on.

## Setting It Up

1. In Immich, create a second API key with only album.read, asset.read, asset.view and tag.read. It cannot change or delete a photo.
2. Set POSTING_IMMICH_API_KEY in .env to that key.
3. Run `make start`, which also creates secrets/posting.key.
4. Open http://posts.cullgull.localhost.

## Connecting Your Account

Type your server's address, such as pixelfed.example, and press "Connect". Approve access on your server, and you return to the Posts page. It shows your username and the day access expires, in your browser's time zone, usually a year away.

- From 14 days before that day, the page asks you to connect again.
- Connecting another account replaces the first.
- Some servers review new apps first. The page says so, and an administrator there has to approve Cullgull before you can connect. Press "Connect" again at any time to check. If the administrator deleted Cullgull instead, delete state/posting/posting.sqlite and run `make restart` to register again. This also deletes your captions and alt text, so copy them first.

Anyone using this computer can open the page, since it has no login.

## Choosing What to Post

1. Choose an album under Groups. Photos outside it are never shown there, whatever their tags.
2. In Immich or Lightroom, give the photos of one post the same tag, made of cullgull, a year and month, and a title: cullgull/2026-12/lisbon-trams.
3. Press "Refresh". Each tag is one group, with its photos in the order they were taken. Click one to open it.

- The month keeps titles apart, so you can post the same subject again in another one. It has to look like 2026-12, but publishing in a later month is fine.
- The title is a label for you, and is not sent. Rename the tag before publishing if you like. The caption stays.
- Photos with another tag under cullgull/, such as cullgull/trams, are in no group. The page says how many there are.
- Tags outside cullgull/ are ignored.
- Archived photos are left out. So are videos, and the page says how many.
- A group cannot be published while one of its photos is in another group too, or has a tag below the title. The page names the photo.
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

## What Is in Each Picture

The page shows each photo as it will be sent. Save one from the page to get the exact file.

- It is made from Immich's preview, with your edits, as an upright sRGB JPEG.
- It holds the camera, lens, aperture, shutter, ISO and focal length, where Immich knows them.
- It holds no place, date, serial number, name or copyright notice.

## What Is Kept

| File                         | Holds                                                                  | If you delete it                                    |
|------------------------------|------------------------------------------------------------------------|-----------------------------------------------------|
| state/posting/posting.sqlite | The account, with its access encrypted, and your captions and alt text | You connect again, and type the captions again      |
| secrets/posting.key          | The key to that encryption. Back it up apart from state                | `make start` makes a new one, and you connect again |
| state/posting/prepared/      | The pictures shown on the page                                         | They are made again                                 |
