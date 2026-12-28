---
created: 2026-12-28
updated: 2026-12-28
---

# The Weekly Picks Screen

## Table of Contents

1. [The Button In The Grid](#the-button-in-the-grid)
2. [What The Screen Shows](#what-the-screen-shows)
3. [One Screenshot Large](#one-screenshot-large)
4. [Leaving And Coming Back](#leaving-and-coming-back)
5. [Copying And Deleting](#copying-and-deleting)
6. [The Markdown](#the-markdown)
7. [Meeting The Other Specs](#meeting-the-other-specs)

## The Button In The Grid

SummariseButton (new) is the last button in the Commit section of the grid's console. It is always there, and reads "Summarise the 3 selected with Mistral". One press, or Shift+S, opens the screen, which starts the reading. The press deletes nothing.

GridOpener.canSummarise (new) decides for the button and the key. The button is disabled, and the key does nothing, in three cases:

- Nothing is selected. It then reads "Summarise with Mistral".
- CullSession.hasMistralKey (new) is false. "MISTRAL_API_KEY is missing from .env" shows under it once something is selected.
- The session is moving photos, with "Moving photos" as its title. A move that ends later cannot then change the screen.

## What The Screen Shows

WeeklyPicksView (new) fills the window, as the views of one photo and side by side do. The album's header and the session's message stay above it. Then come a toolbar and two columns, which scroll on their own.

| State   | Toolbar                                                            | Left column                                                  |
|---------|--------------------------------------------------------------------|--------------------------------------------------------------|
| Reading | "Cancel", "Shortcuts (?)", Undo                                    | "Mistral is reading 3 screenshots", or "1 screenshot"         |
| Failed  | "Back to the grid (Esc)", "Shortcuts (?)", Undo                    | The reason as an alert, and "Try again"                      |
| Read    | "Back to the grid (Esc)", "Shortcuts (?)", Commit, Undo            | The list, then what was left out                             |

- Commit holds "Copy and delete 9". Undo is UndoSection, as in every other view, and Z presses it. The [wireframes](wireframes/1-index.md) show each state.
- Escape does what "Cancel" or "Back to the grid" does, unless a screenshot is large. Leaving aborts a reading under way.
- While reading, a ring turns beside the text in the left column. It fades instead where the system asks for less motion.
- The list is one box with a textarea for each pick and quote, holding its markdown. PicksDraft (new) holds the texts as the user changed them, without the screenshots they excluded. With no picks and no quotes, there is no list, and Commit holds "Delete 9".
- The right column holds the screenshots in the grid's order, at preview size. Each has a caption: the name of its pick, "Quote by A. Speaker" or "Quote", "Nothing found", or "Answer could not be used". Under it, OtherAlbums names the other albums it is in.
- A screenshot that is kept has a second line: "Picked, so it stays" or "Marked to archive, so it stays".

- FoundSign (new) puts a tick in the top right corner of each that gave a pick or a quote, and a yellow cross on the others.
- An Exclude button under each calls PicksDraft.exclude (new). It takes the screenshot off the screen, and its text too unless another screenshot shows the same thing. There is no way to bring it back but to send it again.
- A text left blank is not copied. Its screenshot is still deleted, unless excluded.

PicksReport.describe (new) says what was left out, one line for each that applies:

- Neither a pick nor a quote: "Nothing found in any of the screenshots."
- Otherwise, some with nothing: "Nothing found in 2 of 10 screenshots."
- Some unusable: "The answer for 1 of 10 screenshots could not be used. Exclude any you want to send again."
- Some are excluded: "Excluded: 1. These stay in the grid." The other lines no longer count them.
- Some are kept: "Picked or marked to archive: 1 of 10 screenshots. These stay in the grid."
- isMerged is false: "Repeats could not be checked, so one thing may be listed twice."

## One Screenshot Large

Each screenshot is a button. Pressing it makes that screenshot fill the right column in place of the others, in every state of the screen. The left column does not change.

- The preview is as large as fits the column, with its caption under it.
- Once the list shows, the text of that screenshot is marked in it. Nothing is marked when it gave none.
- "All screenshots (Esc)" above it, or a click on the screenshot itself, brings the others back. The one that was large is scrolled into view and has the focus.
- While it is large, Escape does that alone, so the button in the toolbar reads "Back to the grid" without its key.

WeeklyPicksView holds which one is large, since both columns and Escape depend on it.

## Leaving And Coming Back

useScreen holds the photos sent, in Place.screenshots (new). The screen shows and reads these, since a deleted photo leaves the album while its picture must stay beside the list.

- GridOpener.summarise (new) goes through the same wrapper as the other two ways out of the grid, so the grid's place is kept. Place.comparedIds holds the IDs sent, so GridPlace.findFocus gives the focus to the first of them, or to its neighbour once it is deleted.
- AlbumGrid gets the selected IDs as startSelectedIds (new), and usePhotoSelection starts with them. It already drops an ID the grid no longer lists, so deleted ones go and the rest stay selected.
- The grid passes what was selected to onLeave, and Place.keepsSelection (new) says whether going back selects it again: after this screen and after viewing one photo, but not after comparing.

## Copying And Deleting

useCopyAndDelete (new) runs these in order:

1. Copy the list, unless it has no text. If that fails, "Could not copy the list, so nothing was deleted." shows until a copy works.
2. Call CullSession.trashUnpicked with every screenshot not excluded that is still in the album, without those CullAlbum.isKept is true for.
3. When it returns true, return to the grid. The console's foot there reads "9 photos moved to Immich's trash.", under "Undo delete of 9 (Z)".

CullSession.trashUnpicked needs no change. It needs no pick, and the server reads the marks again and leaves out a photo picked, marked or archived since. When it returns false, the session's message says why and the list stays. The button then counts only the photos left to delete.

The button is a MoveAction from MoveActionFactory.buildCopyAndDelete (new), drawn by CommitSection. So it waits as every delete does, such as for "Checking other albums", and says why. While it is disabled, or when every screenshot is kept, each text can still be selected and copied by hand.

useScreen.closeWeeklyPicks (new) returns to the grid only while this screen still shows. A delete that ends after the user has left cannot close another view.

## The Markdown

PicksMarkdown.buildEntries (new) gives a text for each pick and quote, and PicksMarkdown.build (new) joins them: the picks, then the quotes, with a blank line between any two of them. There is no line break at the end.

```markdown
Example Book - A. Writer
- a novel about a lighthouse

Example Workshop - B. Teacher
- https://example.org/workshops/printing
- a day of printing
- Saturday 9 January

"A made-up sentence worth keeping." - A. Speaker (The Example Times)
```

- The first bullet of a pick is its address, where there is one. The brackets of a quote hold the address, or else the source, or are left out. So is the dash after a quote when the screenshot names no speaker.
- A backslash goes before each of these in every text but the address: \ ` * _ [ ] < # $ ~ and before a = or % that another one follows. Without it, a # in a title would become a tag in Obsidian.
- The server has already made each text a single line.

## Meeting The Other Specs

Neither is built. Whichever is built second is brought up to date first.

- [Album menu](../../2026-12-28e-add-to-album-menu/index.md): it adds services to buildRoutes in main.ts and props to AlbumGrid, as this does.
- [View addresses](../../../3-archive/2026-12-27d-view-addresses/index.md): this screen takes no address of its own, since a reload loses the list. Any change of address closes it. Going forward never opens it again, since that would send images with no press of the button.
