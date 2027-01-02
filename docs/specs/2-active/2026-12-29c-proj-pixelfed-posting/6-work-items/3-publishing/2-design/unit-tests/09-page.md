---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Page

## PostsApi.publish, PostsApi.checkAgain and PostsApi.readDeliveries

Test file: src/posting/page-api/tests/posts-api.test.ts

```text
publish: posts the account, the caption, the alt texts and the keys
checkAgain: posts to the group's check route
readDeliveries: reads the deliveries
getHistoryPhotoUrl: names the post and the position
```

## Hooks

Test files are in src/posting/page/hooks/tests and src/posting/page/hooks/sending/tests.

### useAddress

Test file: use-address.test.ts

```text
#/history, #/history/12 and #/settings: read as their pages
```

### usePosts and usePublishingPoll

Test file: use-publishing-poll.test.ts

```text
group publishing: reads the deliveries a second after each answer, shows the progress, and keeps the other lists of the view as they are
state changed: reads the view, and stops once none is publishing or unknown
group unknown: reads it five seconds after each answer
read fails: reads again a second later
none publishing or unknown: reads nothing
usePosts.publish and checkAgain: show the view the server answers with, and throw when it refuses
```

### useMoveToHistory

Test file: use-move-to-history.test.ts

```text
address of a group that is in the history: becomes that of its post there
address of a group that is not: stays
```

### usePostsView.updateView

Test file: use-posts.test.ts

```text
view replaced while a read was under way: changes the newest one
```

### usePublishing

Covered by the page's tests below, since it holds only what they show.

## Page

### GroupContents.isLocked

Test file: src/posting/page/tests/group-contents.test.ts

```text
group publishing or unknown: true. Failed, or never sent: false
```

### A Group's Page

Covers GroupPage, GroupPhotos, PhotoCard, CaptionBox, SavedTextBox, ReorderButton, RefreshButton, GroupEditor, PublishRow, PublishDialog, EarlierPosts and DeliveryLine.describe (Posting).

Test files: src/posting/page/views/sending/tests/publish-row.test.tsx and publish-dialog.test.tsx, through renderPosts

```text
"Publish now" is disabled while there is a problem, an order is not saved, or the access has expired
"Publish now" opens a dialog naming the group by its title, the account and the photos that go, with "Cancel" focused
dialog over the server's limit: says how many will not be sent
dialog with photos that went out before: says how many of those that go
"Cancel": sends nothing
confirmed: sends the text on the screen, typed a moment ago included, and the photos that go
refused: shows the server's reason, and the button works again
publishing: shows the progress, with the boxes read-only, and "Refresh", "Reorder" and "Take out of the group" disabled
publishing: a click on a photo selects nothing
failed: shows the reason, and "Publish now"
unknown: shows the reason and the moment with its zone, "Check again" in place of "Publish now", and no problem
"Check again": asks the server, and shows what it answers
photo that went out twice: links to both posts, each with its day and zone
```

### GroupList and DeliveryLine.describeShortly

Test file: src/posting/page/views/group-pages/tests/groups-page.test.tsx

```text
group publishing: its row says which photo is being sent, or that the post is being made
group failed or unknown: its row says so, in the colour of a warning
```

### App, PageBar, HistoryPage, HistoryPost and SettingsPage

Test files: src/posting/page/views/tests/app.test.tsx and src/posting/page/views/history/tests/history-page.test.tsx

```text
bar: leads to each page, and marks the one shown, in page-bar.test.tsx beside it
group published while its page is open: shows its post in the history
history with no post in the address: opens the newest, with the others under "Earlier"
history of an older post: opens it, with the others under "Other posts"
open post with a title: shows it with the tag beside it, the moment with its zone, the account, the pictures with their alt text, the caption and the link
photos with its tag that were not posted: says how many
nothing published, or a post that is not there: says so
picture that does not load: says so in its place
settings: says there is nothing to set yet
```
