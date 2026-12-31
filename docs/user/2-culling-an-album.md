# Culling an Album

## Two Ways to Cull

- Pick the keepers, then press "Delete the unpicked".
- Cull the rejects, then press "Delete the culled".

Use whichever leaves you fewer photos to mark. Nothing is deleted until you press one of those two buttons. What each one takes is in [Deleting and Restoring](5-deleting-and-restoring.md#what-each-delete-takes).

## Grouping Similar Photos

A group is a set of photos to compare. Each has its own colour in the grid.

- "Auto group" groups photos taken close together. A photo joins the group when it was taken within 10 seconds of the one before it. Change "Auto group tolerance (sec)" to widen or narrow that.
- Some photos have no camera details, such as those saved from WhatsApp. Their time is often when the file was saved, so "Auto group" also needs them to look much alike. It misses some repeats this way, and can still join photos that only look alike. Group those it misses by hand.
- To group photos by hand, select them and press G. "Auto group" keeps the groups you made by hand.
- "Auto group" skips photos you have already looked at. To have them offered again, see [Starting Again](9-troubleshooting.md#starting-again).
- "Auto group" makes no group in which every photo is picked, favourites included, since there is nothing left to choose.
- Videos cannot be grouped.

To drop a group you do not want, select one of its photos in the grid and press "Delete group, keep photos". The photos stay in the album, and can be grouped again.

## Comparing Side by Side

Open a group, or select any photos and press Enter. They show side by side, and zooming or moving one does the same to all of them. Zoom with the wheel, a pinch or the keys, and drag to move.

Photos need no group to be compared, and any groups they are in stay as they are.

## Finishing a Group

- "Delete the unpicked" keeps the picks, and deletes the rest, culled ones included. With no pick, it deletes the whole group. Either way it finishes the group.
- "Delete the culled" deletes only those. The group stays open while two or more photos are left in it.
- "Next group" finishes this group and opens the next one, deleting nothing.
- "Back to the grid" or Escape finishes the group and returns to its place in the album, deleting nothing.

The next group opens once you delete the unpicked, or once fewer than two photos are left in the group, since there is nothing more to compare. A photo left over stays in the album. After the last group, the grid shows. Photos you selected and compared without a group always return to the grid.

The browser's back button only leaves a group, without finishing it. A group goes once you finish it, or once fewer than two of its photos are left.

## Picks

A pick marks a keeper.

- An Immich favourite counts as picked until you unpick it. Unpicking never changes the favourite itself.
- F, or the star side by side, makes a photo a favourite in Immich, or takes that off. A new favourite is picked too. One that stops being a favourite keeps its pick.
- Picks stay after a cull. A photo picked in one album counts as picked in every album it is in.

Because favourites are keepers, an album holding one can be deleted down to it without you picking anything else.

## Culls

A cull marks a photo for deletion.

- Culling a picked photo unpicks it, and picking a culled one takes the cull off.
- In the grid, select several photos and press X to cull them all, or U to take their picks and culls off. X never takes a cull off.
- Side by side, a culled photo leaves the view. Undo brings it back, with the mark it had before.
- To take off a cull made before you opened the album, choose "Culled" in the grid, then press U.
- Taking the cull off a photo leaves it unpicked, a favourite included. Press P to pick it again.
- A photo culled in one album is culled in every album it is in.

## Cropping and Straightening

With one photo open, press "Crop" or R. Enter saves, R resets and Escape cancels.

- Drag a corner of the frame to make the crop smaller or larger. It keeps its shape, and the frame fills the view again once you let go.
- Choose landscape or portrait and a shape, or keep the photo's own with "Original".
- Drag inside the frame to move the photo behind it. Scrolling, + and - zoom it.
- Drag anywhere outside the frame, where the pointer turns into a curved arrow, to tilt the photo. The slider tilts it too, and so do the left and right arrow keys: by 0.1 degrees, or by 1 degree with Shift. A finer grid shows while you hold the button, to line the horizon up against.
- Press "Black out" or L to black out what the crop cuts off, and again to bring it back.
- Press Cmd+Z on a Mac, Ctrl+Z on Windows, or Z to undo your last change to the frame or the tilt, then the one before it. A whole drag is one change. A reset can be undone too. Undoing here never takes back a cull or a delete.

What saving does depends on the tilt:

- Without a tilt, the crop is an edit in Immich. The original file is unchanged, and you can change or remove the crop here or in Immich.
- With a tilt, the page uploads a new photo named after the original, such as IMG_0001-cropped.jpg. It has the original's date, place, camera, description, rating, tags, pick, favourite and albums.
- The original then goes to Immich's archive, out of its albums and without its favourite, pick or cull.
- A live photo always becomes a new photo, without its motion.
- A shared album you may only view keeps the original, and the new photo does not join it.
- Opening the crop tool on such a new photo shows the original, from Immich's archive, with your frame on it, so that you can change it. Saving replaces the new photo, which goes to Immich's trash.
- That works in the browser you cropped in, for your last 500 crops. The tool opens the new photo itself when the original is gone, when you edited the new photo in Immich, or while Immich's trash is off.
- Undo takes a crop back. A new photo goes to Immich's trash, and the original returns to where it was, even after you changed the crop.
- Faces you tagged by hand have to be tagged again on a new photo.

## The Sections of Buttons

- Metadata, in the grid only, counts the photos and groups, and lists the shortcuts.
- View filters, sorts and groups the photos in the grid. It changes no photo.
- Plan opens or compares photos, marks them as picked or culled, and changes favourites. Nothing leaves the album.
- Commit deletes the photos you marked, or archives those open or selected, at once. In the grid it also sends selected screenshots to be summarised, and with one photo open it holds the crop tool.
- Undo takes back the culls, deletes, archives, crops and removals from an album one at a time, the latest first.
