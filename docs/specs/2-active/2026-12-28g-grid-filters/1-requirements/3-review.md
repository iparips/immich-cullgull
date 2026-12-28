---
created: 2026-12-28
updated: 2026-12-28
---

# Review: Grid Filters Requirements

## Requirements Review

2026-12-28. The reviewer said not ready, with small edits only. Ready now that all nine are fixed.

### Req-1: The filters' effect on the view of one photo was unstated [fixed]

src/page/views/album-view.tsx passes the filtered list to the one-photo view, so the filters decide its arrows. The requirements covered only the grid.

Fixed: In Scope says the filters apply there as now, and that the open photo stays listed.

### Req-2: The README's advice before a bulk delete would become wrong [fixed]

"Deleting And Restoring" says to choose "Unpicked" to check first. With an orientation chosen, that no longer shows everything the delete takes.

Fixed: In Scope names that passage.

### Req-3: The unbuilt addresses spec holds the same filters and was not linked [fixed]

GridFilter in 2026-12-27d-view-addresses holds the unpicked switch and the year.

Fixed: linked under Project, with the address left to that spec under Out of Scope.

### Req-4: References lacked briefs and a system name, and ran long [fixed]

Six of the seven entries only described the file.

Fixed: cut to five code entries, each saying when to open it.

### Req-5: The delete label with a year was unstated [fixed]

The button adds " of 2024" when a year is chosen.

Fixed: In Scope gives the wording with a year.

### Req-6: Mouse and keyboard choices were not told apart [fixed]

useBlurOnClick keeps the focus on a button pressed with a key, for Tab.

Fixed: only a choice made with the mouse gives the keyboard back.

### Req-7: The photo frame check did not start from an empty album [fixed]

A portrait already in it would fail the check.

Fixed: the setup says the album is empty.

### Req-8: The delete button check held two outcomes [fixed]

It checked the count, which a unit test covers, and the fit.

Fixed: it checks only the fit, on the longest label.

### Req-9: The decisions index was out of reading order [fixed]

It listed 3-orientation.md first.

Fixed: reordered.
