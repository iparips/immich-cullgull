---
created: 2027-01-02
updated: 2027-01-02
---

# Decisions: Ungrouped

No decision is open. [D12](../1-requirements/3-decisions.md) is with the requirements.

## Assumptions

- One search per tag after each grouping is quick enough. With 200 tags, four searches at a time and 30 milliseconds each, it takes about 1.5 seconds. If it is slow, importAfter can search only the tags it changed. The acceptance criteria try this in a large album.
- The list of loose photos can go to the page whole. A photo takes about 400 bytes, so 5,000 of them make 2 megabytes, over a local connection.
- Immich answers a change to a few hundred photos within the 255 seconds that the server waits. If not, the change counts as one that stopped half-way.
- Only one person uses the page. In two tabs, the server checks each change against the last read, and each tab shows what it was last told.
- Z undoes on a group's page too, as it does everywhere when culling.
- A group made by taking a tag from before gets the title typed now. The older title is not kept.
