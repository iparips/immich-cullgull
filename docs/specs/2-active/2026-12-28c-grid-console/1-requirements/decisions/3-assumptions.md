---
created: 2026-12-28
updated: 2026-12-28
---

# Assumptions

- G still groups the selected photos, though its button has gone from the console, as the user asked. If nobody groups by hand, the key and what it does can go too.
- Z undoes in every view, in place of Shift+X, which brought back the culled side by side. If another key is wanted, only the key changes.
- Commit has that name with photos open too, though the user named it for the grid. If only the grid should have it, the two menus need their own word.
- After archiving the open photo, the next one shows, or the previous one after the last. If the page should stay put instead, there is no photo to stay at.
- In the grid, Shift+A takes the selected photos alone, never the focused one. If it should follow X, one press can archive a photo that is not selected.
- When an undo fails, it stays the next one, so older moves cannot be undone here until it works. If that blocks someone, the undo needs a way to skip it.
- The console has buttons to pick and to cull the selected, since those are planning too. If the keys are enough, only "Unpick the selected" is added.
- Culling the selected clears the selection, as the user asked. Picking or unpicking them leaves them selected, except a photo that the filter then hides. If hidden photos should stay selected, a delete or archive could take photos out of sight.
- P still picks or unpicks the focused photo alone. If P should act on the whole selection, as X does, it needs a rule for a mix of picked and unpicked.
- In the grid, Undo sits at the foot of the console, after Commit. If it should stay in the header, nothing moves.
- "Unpicked" leaves out photos marked to archive and includes the culled, as now, and "Picked" shows only picks. If a photo marked to archive should show under more than "All", the filter needs a fourth choice.
- R still switches between unpicked and all. If it should reach "Picked" too, it steps through the three.
- Group by month starts on in the timeline and off in an album, as the user asked, and goes back to that when the album is opened again. If the choice should be kept, the page must store it.
- A photo's month follows the time zone of the browser, as its year does now. If it should follow where the photo was taken, the page needs that from Immich.
- A group for comparing may span two months. It stays one group, with its photos under both headings. If months should split groups, "Group by time" changes too.
- With one photo open, its Pick and Cull buttons move from below it to the top menu. Side by side, each photo keeps its own as well, since they show its mark. If the menu should be the only place, each photo needs another sign of its mark.
- The grid shows the star, but has no button or key to change it, since only the other two views were asked for. If the grid should have it, the console gains a button for the selected photos.
- Changing a favourite is undone by pressing the button again, not by the undo button. If undo should cover it, the page must remember each change.
- The undo button covers culls, deletes and archives, per D10 and D11. If it should also step back through picks and favourites, the page must remember each change.
- While the shortcuts pane is open, the other keys do nothing. If they should work, Escape has two meanings at once.
- Side by side, "Delete the unpicked" needs no pick, as the user asked, since some groups have no keeper. In the grid it still needs one. If it should not, a single press could delete an album nobody has looked at.
- Side by side, neither delete button touches photos marked to archive. Only photos marked by an earlier version have that mark, per D9.
- Shift+X deletes the culled in the grid and side by side, as the user asked, and does nothing for one open photo, which has no such button. If X and Shift+X prove too close, another key is needed.
- A group stays open when some of its photos could not be deleted, as now, so that the user sees them. If it should close, the message about them shows in the grid instead.
- Photos compared without a group get the same buttons, and return to the grid by the same rule. If only groups should change, the two kinds of comparison need separate menus.
- The next group stays selected in the grid after one closes, but the grid stays at the group just closed. If Enter should not lead to it, the grid selects nothing.
- The view of one photo keeps the "Choose another album" link, since only the group view was named. If it should go there too, it is the same small change.
- When both a photo and a group are selected, Enter opens the photo. "Group by time" selects the first group, so this is common. If the group should win, the photo opens only by double-clicking.
- The next group is the first one at or after the focused photo, or the first in the grid when none follows. If it should always be the first in the grid, the focus plays no part.
- With nothing selected and no groups, Enter opens the focused photo, as F does now. If it should do nothing, a photo must be selected with Space first.
