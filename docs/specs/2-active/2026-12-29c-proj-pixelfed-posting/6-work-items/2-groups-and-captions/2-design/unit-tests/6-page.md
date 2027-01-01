---
created: 2027-01-01
updated: 2027-01-01
---

# Unit Tests: Page

These run in happy-dom, as the tests of ConnectionPanel (Posting) do. The hooks' test files are in src/posting/page/hooks/tests.

## PostsApi

Test file: src/posting/page-api/tests/posts-api.test.ts

```text
each new method calls its route, and the two saves set keepalive
getPhotoUrl gives the picture's path
readPhotoFailure gives the server's message, and null when the picture answers
```

## ZonedTimes.writeMoment and writeDay

Test file: src/posting/page/tests/zoned-times.test.ts

```text
writeMoment
  17:00 UTC on 1 January 2027 in Paris: Fri 1 January 2027, 18:00 Europe/Paris (UTC+1)
  the same clock time in July: (UTC+2)
  a zone at zero: (UTC+0)
writeDay
  late evening UTC, in Tokyo: the next day, with Asia/Tokyo
```

ZonedTimes.buildForBrowser only reads the browser's zone, and main.tsx alone calls it.

## Hooks

```text
useAddress (use-address.test.ts)
  #/groups/12: that group; #/groups, nothing, or anything else: Groups
  address changes: follows it
TypedTexts.layOver (typed-texts.test.ts)
  caption and alt text typed: replace the server's, on that post and that photo alone
  post no longer in the view: leaves the view as it is
usePosts (use-posts.test.ts)
  reads the view once, when the page opens
  keeps what was typed while a refresh ran
  keeps the groups on screen when a refresh fails, and says why
useAlbums (use-albums.test.ts)
  gives the albums by name, or why they could not be read
useSavedText (use-saved-text.test.ts)
  saves once, half a second after the last key
  saves at once on flush, on unmount, and when the page is hidden
  nothing typed: saves nothing on any of them
  says why a save failed, and saves again on the next key
  a slow first save answers after a second has started: stays waiting
usePhotoFailure (use-photo-failure.test.ts)
  asks for the reason only once a picture has failed
  new key: forgets the failure
```

## App

Test files: src/posting/page/views/tests/app.test.tsx for the account, and src/posting/page/views/groups/tests/groups-page.test.tsx and group-page.test.tsx for the rest. All render App with new ZonedTimes('Europe/Paris').

app.test.tsx changes in three rows of its table, whose days gain their zone:

```text
connected: Access expires on 12 January 2027 Europe/Paris
expiring: Access expires on 12 January 2027 Europe/Paris. Connect again before then.
expired: Access expired on 12 January 2027 Europe/Paris.
```

It gains one case:

```text
no account yet: shows neither the bar nor the groups
```

groups-page.test.tsx:

```text
bar: links to Groups, as the current page
no album chosen: says so, and "Refresh" is disabled
album chosen in the box: shows its groups, and when it was read, with the zone
album list fails: shows why, with the saved groups
album without groups: says how to tag them
strays: says how many, their tag, the shape and the example; one photo: in the singular
limits not read: says so
row: counts photos, those in two groups, and videos; leads to the group
```

group-page.test.tsx:

```text
shows the group's name, its count and its photos in order
caption typed: counts its characters, and shows each problem as it appears
caption with a < before a letter: warns
alt text typed: counts it, and saves it for that photo
more photos than the server takes: marks each that will not be sent
prepared picture fails to load: shows why
group gone after a refresh: says so, with a link to all groups
```
