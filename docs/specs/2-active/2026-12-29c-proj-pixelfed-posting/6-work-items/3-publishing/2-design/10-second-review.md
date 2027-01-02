---
created: 2027-01-02
updated: 2027-01-02
---

# Second Design Review Notes

## Design Review (round 2)

2027-01-02. Verdict: not ready, with 14 findings. All are fixed, so the design is ready for commits 1 to 9. What needs Ungrouped is not designed, and was not reviewed.

### Des-16: The lint rule refuses an import of pixelfed/posts [fixed]

A package is entered through its own index, and ESLint refused the nested one.

Fixed: src/posting/pixelfed/index.ts exports the four services.

### Des-17: A photo Immich cannot supply left no state [fixed]

The requirements call it failed. The design prepared every picture before the post was saved, so closing the page lost the reason.

Fixed: the post is saved first, and preparing the pictures is the attempt's first step.

### Des-18: The page stopped reading before the automatic look had answered [fixed]

The post is saved as unknown, then looked for. A page that read in between showed unknown for good.

Fixed: the page goes on reading every five seconds while a group is unknown.

### Des-19: Some tests and fakes that stop working were not named [fixed]

Fixed: the table of construction sites names them.

### Des-20: usePublishing had no account to send [fixed]

Fixed: it takes the account, and says where the limits come from.

### Des-21: What an unknown post says was partly undefined [fixed]

The doubts an attempt saves had no words, one message ended in two full stops, and the server cannot write a time in the browser's zone.

Fixed: both doubts are worded, and the page adds the time.

### Des-22: The user guide kept a sentence that becomes false [fixed]

Fixed: 09-docs.md has its replacement.

### Des-23: A test could pass on an address change that fails in a browser [fixed]

happy-dom fires hashchange on history.replaceState, and a browser does not.

Fixed: the design names window.location.replace. Back and Escape are checked in the browser trial.

### Des-24: A post that cannot be read could make a lost one look absent [fixed]

Such an entry was left out of the list, which leads to a second post.

Fixed: one of them makes the whole page an error, and the look unsure.

### Des-25: A problem found while the pictures were prepared did not stop the group [fixed]

Fixed: with Des-17, the last check and the save run with nothing in between. Nothing is prepared before them.

### Des-26: Commit 1 added a fake that nothing used [fixed]

Fixed: it arrives in commit 3, whose tests use it.

### Des-27: Some changed components had no heading in the test plan [fixed]

Fixed: the heading on a group's page names each.

### Des-28: The mark of an earlier post was missing in three pictures [fixed]

Fixed: it is in all five. The index says that "Save the order first." is not drawn.

### Des-29: Text rules were breached [fixed]

Fixed: the tables line up, three files gained a table of contents, and 01-design.md names the file with the docs' text.
