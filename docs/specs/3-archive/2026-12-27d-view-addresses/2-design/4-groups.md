---
created: 2026-12-27
updated: 2026-12-28
---

# Groups

## What Identifies A Group

PhotoGroup gains an id, made by crypto.randomUUID when the group is made. Every change to a group keeps its id, so its address holds while other groups finish and its number changes.

- "Auto group" makes new groups, each with a new id. An address of a group it replaced leads to the grid.
- An id made from the group's photos was rejected. A photo ungrouped from one group can start another, and both would then share an id.
- crypto.randomUUID needs a secure page. Browsers count localhost and 127.0.0.1 as secure.

CullState finds, selects, finishes and replaces groups by id. CullState.currentIndex stays, as the group selected in the grid and nothing more. "Next group", "Delete the unpicked" and taking a photo out name the group they act on, so none of them can reach the wrong one.

### Which Group Is Selected Afterwards

| Change                             | Selected afterwards                                           |
|------------------------------------|---------------------------------------------------------------|
| CullState.moveOn, the selected one | The group after it, or none when it was last, as today        |
| CullState.moveOn, another one      | The same group as before                                      |
| CullState.replaceGroup, now empty  | As for CullState.moveOn, but no photo is marked looked at     |
| CullState.deleteGroupsOf           | The same group as before, or none when it was deleted         |

With none selected, CullState.moveOn also selects the group after the one it finishes.

## When Groups Are Stored, Read And Dropped

GroupRepository (new) keeps one entry per album in the browser's localStorage. The key is `immich-keepers.groups.` and the album's ID. The value is JSON, a list of each group's id, photoIds and isMadeByHand.

| When                                          | What happens                                                             |
|-----------------------------------------------|--------------------------------------------------------------------------|
| An album has been read, before it first shows | Its groups are read once, less any photo no longer in the album          |
| Any change to the groups                      | All of the album's groups are written, in the same step as the change    |
| A group is finished, deleted or emptied       | It is left out of that write                                             |
| The last group goes                           | The album's entry is removed                                             |
| The album could not be read                   | Nothing is read or written, so the stored groups stay                    |

- CullSessionRepository.change is the one place every change passes through, so it does the writing. It writes only when it was given a new state and isAlbumRead is true.
- GroupRepository remembers the last text it read or wrote, and skips a write that would repeat it. Every pick builds the same groups anew, and would otherwise undo a grouping made in another tab.
- The groups read are put in the photos' order by CullState.sortPhotos, since they may have been stored newest first.
- The selected group is not stored. After a reload the grid has none selected, and a group's address selects its own.
- Text that is not a list of groups counts as no groups, and the next change replaces it.

### When The Album Is Closed

Going back to the list of albums leaves a "Delete the unpicked" running with nobody watching. If the album is opened again, that older session would finish by writing its own list over the new one's.

So useCullSession aborts an AbortSignal when it closes, and GroupRepository.save writes nothing after that. The group being deleted then stays stored, less its deleted photos, until the user finishes it.

### When The Browser Refuses To Store

GroupRepository.save returns false, and the session's message gains "The groups could not be kept in this browser, so a reload will lose them." Each change to the groups that is not kept adds it, unless the message already holds it. GroupRepository reads window.localStorage inside its own try, because the browser can refuse even that.

## The "Delete Group" Button

It is the last control in the Group block of the grid's View section, whose controls change no photo. Its label says that the photos stay:

| Groups the selected photos are in | Label                             | State    |
|-----------------------------------|-----------------------------------|----------|
| None, or no photo selected        | Delete group, keep photos         | Disabled |
| One                               | Delete group, keep photos         | Enabled  |
| Two or more, such as 2            | Delete 2 groups, keep photos      | Enabled  |

- It has the plain look, not the muted red of the buttons that trash photos.
- It has no keyboard shortcut, and does not ask for confirmation.
- The selection stays, so the photos can be grouped again at once. The button then turns disabled, as they are in no group.
- Nothing is sent to the server, so the photos do not count as looked at.
- Pressed while photos move, it does nothing, like "Auto group".
