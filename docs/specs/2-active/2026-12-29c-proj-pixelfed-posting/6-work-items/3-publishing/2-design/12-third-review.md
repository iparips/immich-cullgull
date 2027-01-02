---
created: 2027-01-02
updated: 2027-01-02
---

# Third Design Review Notes

## Design Review (round 3)

2027-01-02, after the copies of photos went and the part with Ungrouped came in. Verdict: not ready, with 11 findings. All are fixed, so the design is ready. The fixes were checked against Ungrouped's code at commit f5365b1, not reviewed again.

### Des-30: A commit's tests needed the one after it [fixed]

Deleting the files of a published post needs the view that leaves published posts out.

Fixed: sorting the posts comes first, as commit 3.

### Des-31: The fakes lacked the new route for deliveries [fixed]

Fixed: aFakePostServices and aPostsApi have it.

### Des-32: Four changed methods had no place in the test plan [fixed]

Fixed: PostsApi.readDeliveries, updateView, GroupContents and the two ways of grouping have cases.

### Des-33: The page's times were missing where days are shown [fixed]

Fixed: the props of each view that needs them say so.

### Des-34: The page's hooks and views had no signatures [fixed]

Fixed: interfaces/9-page.md has each hook, and a table of props.

### Des-35: The tasks left out changed files of the page [fixed]

Fixed: commit 7 and 8 name each with its lines.

### Des-36: One source line was off by one [fixed]

Fixed: every line was read again at commit f5365b1.

### Des-37: Two folders would pass ten files [fixed]

Fixed: the new routes go in routes/sending, and GroupRegrouper finds the old tags itself. groups then has ten.

### Des-38: The architecture missed that groups reads deliveries [fixed]

Fixed: 09-docs.md has the text.

### Des-39: The index miscounted the assumptions [fixed]

Fixed: it says three.

### Des-40: Text rules were breached [fixed]

Fixed: folders of ten files or more are numbered with two digits, and each method names its class.
