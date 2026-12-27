---
created: 2026-12-28
updated: 2026-12-28
---

# The Weekly Picks Screen

## Table of Contents

1. [The Button In The Grid](#the-button-in-the-grid)
2. [What The Screen Shows](#what-the-screen-shows)
3. [One Screenshot Large](#one-screenshot-large)
4. [Keeping The Selection](#keeping-the-selection)
5. [Copying And Deleting](#copying-and-deleting)
6. [The Markdown](#the-markdown)
7. [Meeting The Other Specs](#meeting-the-other-specs)

## The Button In The Grid

SummariseButton (new) is the last button in the console's Act section. It is always there, and reads "Summarise the 3 selected with Mistral". One press opens the screen, which starts the reading. The press deletes nothing.

It is disabled in three cases:

- Nothing is selected. It then reads "Summarise with Mistral".
- AlbumContents.hasMistralKey (new) is false. "MISTRAL_API_KEY is missing from .env" shows under it once something is selected.
- The session is moving photos, with "Moving photos" as its reason. A move that ends later cannot then close the screen.

## What The Screen Shows

WeeklyPicksView (new) replaces the grid, as the other views do. The album's header stays above it, and so does the session's message. The undo button is in the grid.

| State   | Shows                                                                                           |
|---------|-------------------------------------------------------------------------------------------------|
| Reading | "Mistral is reading 3 screenshots", and "Cancel", which returns to the grid                     |
| Failed  | The reason as an alert, "Try again" and "Back to the grid (Esc)"                                |
| Read    | The list, what was left out, the screenshots, "Copy and delete 9" and "Back to the grid (Esc)"  |

- The way back to the grid is at the top. Under it, the left column holds the rest, with "Copy and delete" above the list and what was left out below it. The [wireframes](wireframes/1-index.md) show each state.
- Escape does what "Cancel" or "Back to the grid" does, unless a screenshot is large. Leaving aborts a reading under way.
- The list is the markdown itself in a pre element, so what shows is what is copied.
- The screenshots stand beside it in the grid's order, at preview size. Each has a caption: the name of its pick, "Nothing found" or "Answer could not be used". Under it, OtherAlbums names the other albums it is in.
- A screenshot of a pick that is kept has a second line: "Picked, so it stays" or "Marked to archive, so it stays".
- With no picks, there is no list and no button to copy.

PicksReport.describe (new) says what was left out, one line for each that applies:

- No picks at all: "Nothing found in any of the screenshots."
- Otherwise, some without: "Nothing found in 2 of 10 screenshots. These stay in the grid."
- Some unusable: "The answer for 1 of 10 screenshots could not be used. These stay in the grid, to send again."
- Some of the picks' screenshots are kept: "Picked or marked to archive: 1 of 10 screenshots. These stay in the grid."
- isMerged is false: "Repeats could not be checked, so one thing may be listed twice."

## One Screenshot Large

Each screenshot is a button. Pressing it makes that screenshot fill the right column in place of the others, in every state of the screen. The left column does not change.

- The preview is shown as large as fits the column and the window's height, with its caption under it.
- Once the list shows, the line of that screenshot's pick is marked in it. Nothing is marked when it gave none.
- "All screenshots (Esc)" above it, or a click on the screenshot itself, brings the others back. The one that was large is scrolled into view and has the focus.
- While it is large, Escape does that alone, so the button at the top reads "Back to the grid" without its key.

WeeklyPicksView holds which one is large, since both columns and Escape depend on it.

## Keeping The Selection

useScreen holds the photos sent, in Place.screenshots (new). It outlives the grid, so it serves twice:

- The screen shows and reads these photos. A deleted photo leaves the album, and its picture must stay beside the list.
- On the way back, AlbumGrid gets their IDs as startSelectedIds (new), and usePhotoSelection starts with them. It already drops an ID the grid no longer lists, so deleted ones go and the rest stay selected.

Every other view sets Place.screenshots to an empty list, so the selection is lost after those as it is today. Place.viewedId becomes the first photo sent, so the grid opens there. Once that one is deleted, the grid opens at its first photo.

## Copying And Deleting

useCopyAndDelete (new) runs these in order:

1. Copy the list. If that fails, "Could not copy the list, so nothing was deleted." shows until the next press.
2. Call CullSession.trashPhotos (new) with the picks' screenshots that are still in the album, without those CullAlbum.isKept is true for.
3. When it returns true, return to the grid. The session's message there says "9 photos moved to Immich's trash.", and "Undo delete (9)" is there too.

PhotoMover.trash (new) reads the marks again on the server and leaves out a photo picked or marked to archive since. It deletes nothing when Immich's trash is off. No present request fits: without a pick, PhotoMover.applyMarks deletes only culled photos.

SessionPhotoMover.trashPhotos (new) returns true when the outcome has no failure and no photo kept. Otherwise the session's message says what went wrong, and the list stays. The button then counts only the photos left to delete. To bring back those that went, the user returns to the grid.

MoveBlocker.findReason decides when the button is disabled, as for every other delete. So it waits for the names of other albums, and needs Immich's trash on. While it is disabled, the list can still be selected and copied by hand.

useScreen.closeWeeklyPicks (new) returns to the grid only while this screen still shows. A delete that ends after the user has left cannot close another view.

## The Markdown

PicksMarkdown.build (new) returns the tag line, then one bullet per pick, with no line break at the end:

```markdown
#picks
- Example Book by A. Writer: A made-up novel about a lighthouse. (The Example Times)
- Example Workshop with B. Teacher: A made-up day of printing. (https://example.org/workshops/printing)
- Example Film: A made-up film.
```

- The brackets hold the address, or else the source, or are left out.
- A backslash goes before each of these in the name, summary and source: \ ` * _ [ ] < # $ ~ and before a pair of = or %. Without it, a # in a title would become a tag in Obsidian. The address stays as it is.
- The server has already made each text a single line.

## Meeting The Other Specs

[Grid console](../../2026-12-28c-grid-console/index.md) is built first, and this design is brought up to date with its code once it is merged. What it changes here:

- SummariseButton goes into its Act section, so ActSection takes children after its own buttons.
- Its useScreen gains screenshots, showWeeklyPicks and closeWeeklyPicks. returnPlace is null after this screen, so viewedId decides where the grid opens.
- Shortcuts are a list of Shortcut, so Escape is declared as one, and the screen gets the pane that ? opens.

[View addresses](../../2026-12-27d-view-addresses/index.md) is not built. Whichever of the two is built second is brought up to date first. If that is this one:

- The screen takes no address of its own, since a reload loses the list. It covers the grid's address, and AlbumScreen holds the photos sent in state.
- Any change of address closes it. Going forward or reloading never opens it again, since that would send images with no press of the button.
