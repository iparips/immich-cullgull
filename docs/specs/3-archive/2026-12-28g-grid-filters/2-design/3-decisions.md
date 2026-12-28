---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions: Grid Filters Design

No decision is open.

## Assumptions

- Chrome sends a change event when the mouse picks an option, with no key event before it. A real click in Chrome does send the pointer press that opens the dropdown, but its list of options cannot be driven by a tool. If a key event comes too, ChoiceSelect (page) needs another sign that the mouse was used. The acceptance criteria check it by hand.
- Opening a dropdown and choosing what is already chosen sends no change event, so the dropdown keeps the keyboard until a click elsewhere, as now. If that matters, ChoiceSelect must also watch for the dropdown closing.
