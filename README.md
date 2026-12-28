# Immich Keepers

A local web page for culling an [Immich](https://immich.app) album. You compare similar photos side by side, pick the keepers, and move the rest to Immich's trash.

> **Alpha:** this is an early version, and not all the kinks are ironed out yet.

This is an unofficial project. It is not affiliated with Immich. It was written against Immich v4.0.1, and other versions are untested.

## Table of Contents

1. [What It Does](#what-it-does)
2. [Setup](#setup)
3. [Starting And Stopping](#starting-and-stopping)
4. [Keyboard Shortcuts](#keyboard-shortcuts)
5. [The Four Kinds Of Button](#the-four-kinds-of-button)
6. [Addresses And Going Back](#addresses-and-going-back)
7. [Keeping Groups](#keeping-groups)
8. [Picks](#picks)
9. [Culls](#culls)
10. [Archiving](#archiving)
11. [Albums Of A Photo](#albums-of-a-photo)
12. [Summarising Screenshots](#summarising-screenshots)
13. [Finishing A Group](#finishing-a-group)
14. [The Timeline](#the-timeline)
15. [Years And Order](#years-and-order)
16. [Deleting And Restoring](#deleting-and-restoring)
17. [Memory](#memory)
18. [Starting Again](#starting-again)
19. [Licence](#licence)

## What It Does

- Groups photos taken within seconds of each other, or photos you select by hand, and gives each group a colour.
- Shows a whole group, or any photos you select, side by side at full size. Zooming or moving one photo does the same to all of them.
- Marks each photo as a keeper or to be deleted, and archives photos at once. Immich favourites show a star and start out as keepers.
- Deletes a group's unpicked photos, or only the culled ones, with one button each. Closing the group takes you back to its place in the album. Undo takes culls, deletes, archives and removals from an album back, one at a time. The other albums a photo is in show first.
- Opens one album, or every photo in your Immich timeline, a year at a time if you like.
- Shows each photo's file size on its card, to tell apart files of the same name. It is the size of the original file.
- Lists the albums a photo is in from a right-click menu. There you can take photos out of them, or add photos to another album or a new one.
- Shows an album under a heading for each month, if you like.
- Finds an album by name, and sorts the list by age, name or number of photos.
- Copies a photo's file name, from the symbol beside it, to search for in Immich.
- Summarises screenshots into a markdown list of picks and quotes for your notes, read by a model at Mistral, and deletes them. This is optional and needs a Mistral API key.
- Remembers which groups you have looked at, so you can stop and carry on later.
- Keeps your groups in the browser, so reloading or closing the page loses none.
- Gives every view its own address, so the browser's back button, reload and bookmarks work.

## Setup

You need [Bun](https://bun.sh) and a running Immich server.

1. Clone this repo, then run `bun install` in its folder.
2. In Immich, create an API key under Account Settings, API Keys, with the permissions below.
3. Copy .env.example to .env, then fill in your Immich address and the key.

The key needs these twelve permissions:

- album.read
- album.create
- albumAsset.create
- albumAsset.delete
- asset.read
- asset.view
- asset.download
- asset.delete
- asset.update
- tag.read
- tag.create
- tag.asset

Only archiving and changing favourites use asset.update. Only adding photos to albums, or putting them back, uses albumAsset.create, only taking them out uses albumAsset.delete, and only making a new album uses album.create. Without them, everything else still works.

The key stays in .env, which git ignores. Only the page's own server reads it, and it never reaches the browser.

To summarise screenshots, also make an API key in [Mistral's console](https://console.mistral.ai/api-keys) and set MISTRAL_API_KEY in .env. Then start the page again. Without it, everything else still works. Mistral charges for each screenshot read. This key too is read only by the page's own server.

## Starting And Stopping

Run `bun start`, then open http://localhost:2285. Press Ctrl-C in the terminal to stop it.

The page answers only on the computer it runs on. Other devices on your network cannot open it.

## Keyboard Shortcuts

Press ? in any view of an album to list its shortcuts.

| Key          | In the album grid                                                    | One photo                                      | Side by side                                   |
| ------------ | -------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| Arrows       | Move the focus                                                       | Previous or next photo                         | Move the focus                                 |
| P            | Pick or unpick                                                       | Pick or unpick                                 | Pick or unpick                                 |
| X            | Cull the photo, or all when several are selected                     | Cull                                           | Cull                                           |
| U            | Take the pick or cull off, from one or all selected                  | Take the pick or cull off                      | Take out of the group or view                  |
| F            | Make a favourite, or undo it, for one or all selected                | Make a favourite, or undo it                   | Make a favourite, or undo it                   |
| Shift+A      | Archive the selected                                                 | Archive                                        | Archive                                        |
| Shift+S      | Summarise the selected with Mistral                                  | -                                              | -                                              |
| Z            | Undo the last cull, delete, archive or removal                       | Undo the last cull, delete, archive or removal | Undo the last cull, delete, archive or removal |
| Shift+X      | Delete the culled                                                    | -                                              | Delete the culled                              |
| Shift+D      | -                                                                    | -                                              | Delete the unpicked                            |
| Enter        | Open the selected photos, or else the selected group or the next one | Open its group                                 | -                                              |
| Space        | Select                                                               | -                                              | -                                              |
| G            | Group the selected                                                   | -                                              | -                                              |
| A            | Auto group by time                                                   | -                                              | -                                              |
| N            | -                                                                    | -                                              | Next group                                     |
| +, -, 0      | -                                                                    | Zoom in, out, reset                            | Zoom in, out, reset                            |
| Shift+arrows | -                                                                    | Move the zoomed area                           | Move the zoomed area                           |
| Escape       | Clear the selection                                                  | Back to the grid                               | Back to the grid                               |
| ?            | Show or hide the shortcuts                                           | Show or hide the shortcuts                     | Show or hide the shortcuts                     |

Cmd+Z on a Mac, and Ctrl+Z on Windows, undo as Z does. While you type in a field, they undo the typing instead.

To select several photos in the grid, click one, then hold Shift and click another. Every photo between them is selected, in either direction. Grouping or culling them clears the selection, ready for the next photos.

Enter opens what is selected. One photo opens across the window, even when it is in a group, and several open side by side. They need no group, and any groups they are in stay as they are. Double-clicking a photo opens it alone. After viewing one photo, what was selected in the grid still is.

A group is a shorthand for photos to compare. With no photo selected, Enter opens the selected group, or else the next one from the photo with the focus. With no groups, it opens that photo.

You can also zoom with the wheel or a pinch, and drag to move.

## The Four Kinds Of Button

- View filters, sorts and groups the photos in the grid. It changes no photo.
- Plan marks photos as picked or culled, and changes favourites. Nothing leaves the album.
- Commit deletes the photos you marked, or archives those open or selected, at once. In the grid it also sends selected screenshots to be summarised.
- Undo takes back the culls, deletes, archives and removals from an album one at a time, the latest first.

In the album grid, one more section comes first: Metadata counts all the photos, those the filters show, and the groups, and lists the shortcuts. Plan there also opens photos, or compares them.

There are two ways to plan. Pick the keepers, then press "Delete the unpicked". Or cull the rejects, then press "Delete the culled".

## Addresses And Going Back

Each album, photo and group has its own address, which you can reload or bookmark. The browser's back button goes back one view at a time, through every photo you stepped through. Chrome remembers the last 50 steps in a tab.

- Going back from a group only leaves it. "Next group" and "Back to the grid" finish it.
- An address of a deleted photo or a finished group opens the album's grid, and says why.
- The filters you chose are part of the address too, and so is "Group by month" once you change it.
- Photos you compare without a group come back after a reload, but not from a bookmark.
- Weekly picks do not come back. Their address opens the grid, and nothing is sent to Mistral again.

## Keeping Groups

Groups are kept in the browser you made them in, for each album. A group goes once you finish it, or take out its last photo.

To drop a group you do not want, select one of its photos in the grid and press "Delete group, keep photos". The photos stay in the album, and can be grouped again.

Clearing the browser's data for localhost also clears the groups. With one album open in two tabs, the last change to the groups wins.

## Picks

A pick is a tag named "pick" in Immich, so you can see and search for your picks there too. Immich also writes the tag to the photo's .xmp file.

A favourite in Immich counts as picked until you unpick it, and picking never changes the favourite itself. The page remembers favourites you unpicked in state/unpicked-favourites.txt. Deleting that file picks them again. F, or the star side by side, makes a photo a favourite in Immich, or takes that off. A new favourite is picked too. One that stops being a favourite keeps its pick.

Because favourites are keepers, an album holding one can be deleted down to it without you picking anything else.

Picks stay after a cull. A photo picked in one album counts as picked in every album it is in.

## Culls

Cull marks a photo for deletion, as the tag "to-be-deleted" in Immich. Nothing is deleted until you press "Delete the culled" or "Delete the unpicked".

Earlier versions named this tag "cull". If you used one, rename the tag before you cull anything here: in Immich, open Tags, choose "cull", press "Edit tag" and name it "to-be-deleted". If the sidebar has no Tags, switch on Tags and its Sidebar option under Account Settings, Features. Until then, photos you culled earlier show no mark, and "Delete the culled" leaves them alone.

- Culling a picked photo unpicks it, and picking a culled one takes the cull off.
- In the grid, select several photos and press X to cull them all, or U to take their picks and culls off. X never takes a cull off.
- Side by side, a culled photo leaves the view. Undo brings it back, with the mark it had before. To take off a cull made before you opened the album, choose "Culled" in the grid, then press U.
- Taking the cull off a photo leaves it unpicked, a favourite included. Press P to pick it again.
- A photo culled in one album is culled in every album it is in.

## Archiving

Archiving happens at once, and the undo button takes it back. It is there in every view.

- With one photo open, "Archive" takes it and shows the next one.
- Side by side, "Archive" takes the photo with the focus, or the one whose button you press.
- In the grid, "Archive the selected" takes every photo selected.
- An archived photo keeps its pick, but loses a cull.
- Archived photos stay in their albums in Immich, but this page never shows or deletes them. So an album can show fewer photos here than its count in the list.
- To get a photo back later, open Archive in Immich, select the photo and unarchive it.

## Albums Of A Photo

Right-click a photo to see every album it is in, and to add it to another. Right-click a selected photo to do the same for every selected one. The menu says how many photos it is for.

To take the photos out of an album, untick it. They leave it at once, and the menu stays open. Tick it again to put them back, or close the menu and press Z. Adding to an album has no undo.

- The photos stay in your library and in their other albums. Taken out of the album you are in, they leave the grid.
- "Beach, 3 of 5" means that three of the five photos are in Beach. Unticking it takes out those three.
- You cannot untick a shared album that you may only view.
- Someone else's photo can come out of a shared album too, and Immich may then refuse to put it back.

To add the photos to an album, choose it from the list below.

- The last three albums you added to here are at the top, the latest first, and the rest run from Z to A. Type in the search bar to find one by name.
- "New album" asks for a name, and makes the album with the photos in it.
- The photos stay in the album you are in, with their marks.
- Albums that hold all the photos already are not listed, nor are shared albums that you may only view.
- When one of the three holds all the photos already, the album you added to before it takes its place. The page remembers the last ten in state/last-album.txt. Until your first add, or after you delete that file, the album that Immich updated last is at the top.

## Summarising Screenshots

A model lists what your screenshots are about, such as a book, a film, a workshop or a product, as weekly picks for your notes. A screenshot of a quote is copied word for word instead. This has nothing to do with picking photos to keep.

1. Select the screenshots in the grid.
2. Press "Summarise the 3 selected with Mistral", or Shift+S.
3. Check the list against the screenshots beside it. Click one to see it large, with its text marked, and click it again to go back. A tick in the corner means something was found, and a yellow cross that nothing was.
4. Edit the text if you like. Press "Exclude" under a screenshot to take it and its text off the screen. It stays in the album.
5. Press "Copy and delete", then paste the list into your notes.

- Only the selected images go to Mistral, and only when you press that button or its key. Everything visible in them goes too. A photo you cropped in Immich goes cropped.
- Several screenshots of one thing give one pick.
- A web address is listed only when the screenshot shows all of it. The model can still misread a name, a quote or an address, so check them.
- Deleting moves every screenshot left on the screen to Immich's trash, and out of every album it is in. That includes those in which nothing was found. The undo button brings them back, one step at a time as for any delete.
- Those you excluded or picked stay in the grid, still selected. An Immich favourite counts as picked.
- If copying fails, nothing is deleted. With nothing to copy, the button only deletes.
- The list is not kept. Leaving the screen or reloading the page loses it, with your edits.

The model is DeepSeek V4.1 Flash 1017, hosted by Mistral. To use another that takes images, set MISTRAL_MODEL in .env to its API model ID and start the page again.

## Finishing A Group

Side by side, each button does one thing and says how many photos it takes.

- "Delete the unpicked" keeps the picks, and deletes the rest, culled ones included. With no pick, it deletes the whole group. Either way it closes the group.
- "Delete the culled" deletes only those. The group stays open while photos are left in it.

Closing a group takes you back to its place in the album grid. "Next group" opens the next one instead.

A message naming 403 means the API key lacks asset.update.

## The Timeline

"All photos in the timeline", above the list of albums, opens the photos that Immich shows under Photos, in an album or not. Archived photos are left out.

- Each photo names the albums it is in. Deleting one removes it from them all.
- Deleting waits until every album has been checked for those names, which takes longer here than in one album.
- There is no "Delete the unpicked" here, since one press could take most of your library. Delete the unpicked of a group, or cull photos and use "Delete the culled".
- Photos a partner shares into your timeline show too, but Immich does not let you mark or delete them. "Delete the unpicked" stops with an error when a group holds one.

## Years And Order

Choose a year beside the grid to see only its photos, and "Oldest first" or "Newest first" to order them. This works in every album. The timeline opens newest first, and an album oldest first.

- "Auto group" and "Delete the unpicked" keep to the year chosen. In the grid, the second always needs a pick, and then one from that year.
- Neither keeps to the other filters. When they hide some of the unpicked, "Delete the unpicked" says how many.
- "Delete the culled" takes every culled photo, whatever the year.
- Groups are numbered in the order the photos show.
- "All marks", "Unpicked", "Culled", "Picked", "Starred" and "Starred or Picked" choose which photos show. Starred photos are your favourites in Immich. Unpicked includes the culled.
- "Landscape" and "Portrait" show only photos of that shape. A square photo shows only under "All orientations".
- "Group by month" puts a heading above each month's photos, and is on to begin with in the timeline, but off in an album. It changes no group.

## Deleting And Restoring

- Deleting moves photos to Immich's trash. This page never deletes them permanently, and refuses to delete at all when Immich's trash is turned off.
- Deleting a photo removes it from every album it is in, not only the one you are culling.
- "Delete the unpicked" side by side takes only the photos you are comparing.
- A culled photo you restore in Immich keeps its cull. Take the cull off, or the next "Delete the culled" takes it again.
- "Delete the unpicked" in the album grid takes every photo that is not picked, those you have not looked at included. To check them first, choose "Unpicked" and "All orientations".
- The undo button, in every view, takes back the latest cull, delete, archive or removal from an album, then the one before it. Photos culled together come back together. It names what comes next. The photos return with their marks. It has nothing to undo once you reload the page or open another album.
- To get any other photo back, open Trash in Immich, select the photo and restore it. Immich empties its trash after a set number of days, 30 unless you changed it.

## Memory

Full-size photos take a lot of memory. Most groups need little, but the largest tested, about 60 photos, used about 3 GB once open and 6.5 GB when zoomed right in.

If the page is slow or its tab crashes, lower FULL_SIZE_MEMORY_GB in .env from its default of 1.6 and start the page again. That setting covers the opened photos alone, so the tab uses more than the number you set. Photos in large groups then open less sharply, and say "Reduced detail". Culling or taking out some of them sharpens the rest.

A photo that fails to load is tried once more. If that fails too, press "Try again" under it, or reload the page.

## Starting Again

The page skips photos you have already looked at when it auto groups. Delete state/looked-at.txt to have every unpicked photo, and every favourite, offered again.

## Licence

[MIT](LICENSE). If you build on this, a link back is appreciated.
