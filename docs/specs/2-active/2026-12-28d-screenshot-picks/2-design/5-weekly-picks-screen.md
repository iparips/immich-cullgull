---
created: 2026-12-28
updated: 2026-12-28
---

# The Weekly Picks Screen

## Table of Contents

1. [The Button In The Grid](#the-button-in-the-grid)
2. [What The Screen Shows](#what-the-screen-shows)
3. [Keeping The Selection](#keeping-the-selection)
4. [Copying And Archiving](#copying-and-archiving)
5. [The Markdown](#the-markdown)
6. [Meeting The Two Unbuilt Specs](#meeting-the-two-unbuilt-specs)

## The Button In The Grid

WeeklyPicksButton (new) sits after "Archive the selected" and shows once a photo is selected. It reads "Send 3 to Mistral for weekly picks". One press opens the screen, which starts the reading.

It is disabled, with the reason beside it, in two cases:

- "MISTRAL_API_KEY is missing from .env" when AlbumContents.hasMistralKey (new) is false.
- "Moving photos" while the session moves photos. A move that ends later cannot then close the screen.

## What The Screen Shows

WeeklyPicksView (new) replaces the grid, as the other views do. The album's header, message and undo button stay above it.

| State   | Shows                                                                                           |
|---------|-------------------------------------------------------------------------------------------------|
| Reading | "Mistral is reading 3 screenshots", and "Cancel", which returns to the grid                     |
| Failed  | The reason as an alert, "Try again" and "Back to the grid (Esc)"                                |
| Read    | The list, what was left out, the screenshots, "Copy and archive 9" and "Back to the grid (Esc)" |

- The way back to the grid is at the top. Under it, the left column holds the rest, with "Copy and archive" above the list and what was left out below it. The [wireframes](wireframes/1-index.md) show each state.
- Escape does what "Cancel" or "Back to the grid" does. Leaving aborts a reading under way.
- The list is the markdown itself in a pre element, so what shows is what is copied.
- The screenshots stand beside it in the grid's order, at preview size. Each has a caption: the name of its pick, "No pick found" or "Answer could not be used".
- With no picks, there is no list and no button to copy.

PicksReport.describe (new) says what was left out, one line for each that applies:

- No picks at all: "None of the screenshots gave a pick."
- Otherwise, some without: "No pick found in 2 of 10 screenshots. They stay in the grid."
- Some unusable: "The answer for 1 of 10 screenshots could not be used. They stay in the grid, to send again."
- isMerged is false: "Repeats could not be checked, so one thing may be listed twice."

## Keeping The Selection

useScreen holds the photos sent, in Place.screenshots (new). It outlives the grid, so it serves twice:

- The screen shows and reads these photos. An archived photo leaves the album, and its picture must stay beside the list.
- On the way back, AlbumGrid gets their IDs as startSelectedIds (new), and usePhotoSelection starts with them. It already drops an ID the grid no longer lists, so archived ones go and the unread stay selected.

Every other view sets Place.screenshots to an empty list, so the selection is lost after those as it is today. Place.viewedId becomes the first photo sent, so the grid opens there. Once that one is archived, the grid opens at its first photo.

## Copying And Archiving

useCopyAndArchive (new) runs these in order:

1. Copy the list. If that fails, "Could not copy the list, so nothing was archived." shows until the next press.
2. Call CullSession.archivePhotos with the screenshots of every pick that are still in the album.
3. When it returns true, return to the grid. The session's message there says "9 photos archived.", and the undo button is there too.

SessionPhotoMover.archivePhotos returns true when the outcome has no failure and no photo kept. Otherwise the session's message says what went wrong, and the list stays. The button then counts only the photos left to archive, and the undo button takes back those that went.

MoveBlocker.findReason decides when the button is disabled, as for the other archive buttons.

useScreen.closeWeeklyPicks (new) returns to the grid only while this screen still shows. An archive that ends after the user has left cannot close another view.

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

## Meeting The Two Unbuilt Specs

The grid console is built first, and this design is brought up to date with its code once it is merged. Of this spec and view addresses, whichever is built second is brought up to date first.

[Grid console](../../2026-12-28c-grid-console/index.md), what it changes here:

- The button goes above the four sections, beside "Open" and "Compare", since it opens a view. It is always there. With nothing selected it is disabled, and reads "Send to Mistral for weekly picks".
- The undo button is in the grid's Undo section, so this screen has none. After a partial failure, the user goes back to the grid to undo.
- Its useScreen gains screenshots, showWeeklyPicks and closeWeeklyPicks in the same way. returnPlace is null after this screen, so viewedId decides where the grid opens.
- It deletes MoveButton, so CopyAndArchiveButton needs another way to show its button and blocker. ActSection and MoveAction do that there.
- It removes GridToolbar, and moves useShortcuts to src/page/hooks/shortcuts.
- Shortcuts are a list of Shortcut there, so Escape is declared as one, and the screen gets the pane that ? opens.

[View addresses](../../2026-12-27d-view-addresses/index.md), if built first:

- The screen takes no address of its own, since a reload loses the list. It covers the grid's address, and AlbumScreen holds the photos sent in state.
- Any change of address closes it. Going forward or reloading never opens it again, since that would send images with no press of the button.
