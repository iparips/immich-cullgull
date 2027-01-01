---
created: 2027-01-01
updated: 2027-01-01
---

# Handoff to Review

Built 1 January 2027 from base commit 9933f42. The gate `bun run build` passes: each of its steps ran from a script that overlaps the independent ones, with none left out.

Departures from the design:

- PostServicesFactory.build (Posting) makes the one TagPattern (Posting), not PostingServerFactory (Posting), since its designed signature takes no pattern.
- FoundGroupWriter (Posting) writes the groups whose name is known first. Otherwise a renamed tag that sorts earlier could take, by its ID, the post of a tag made again under the old name.
- PreparedPhotoRepository.deleteAllBut (Posting) keeps a half-written file of a key still in use, so a refresh cannot break a picture being saved.
- PostsViewReader.findPhoto (Posting) gives a photo of two groups its place in the first group by name, since both share one key. A copy saved from the second group's page is named after the first.
- When a picture fails but the server then gives it, usePhotoFailure (Posting) says "The picture did not load. Reload the page."
- While Immich is read, the button says "Refreshing". A failed save reads "Not saved." before the reason.
- Posts (Posting) also splits into usePostsView and useTypedTexts, and useSavedText holds a TextSaver, each to stay within 20 lines a function.
- Small classes and components the design does not name: FoundPhotoBuilder, TaggedAssets, RequestTexts, PostingRefusal.notHere, Quantity, GroupContents, RefreshButton and SavedTextBox (Posting). PostingParts (Posting) moved to a file of its own.

Checked by opening the page in Chrome against a made-up Immich, in a copy outside the repo on ports of its own:

- All four wireframes, a missing preview, an empty album, Back, and saving a caption
- Saving alt text, the answer's headers, and the clearing of unused files, by request
- A server whose limits cannot be read. A successful read of new limits is covered by tests alone

Findings cleared:

- max-depth, LimitsRefresher.refresh (src/posting/accounts/limits-refresher.ts): the catch moved to LimitsRefresher.returnPixelfedError
- complexity, PostsViewReader.read (src/posting/posts-view/posts-view-reader.ts): split into readAlbum and readGroups
- max-lines-per-function, PostServicesFactory.build (src/posting/wiring/post-services-factory.ts): split into buildStores, buildPhotoServices and buildImmichReaders
- max-lines-per-function, usePosts (src/posting/page/hooks/use-posts.ts): split as above
- max-lines-per-function in post-repository, camera-exif, use-posts and groups-page tests, and fake-post-services.ts: cases split, or values moved out
- naming-convention, use-saved-text.test.ts: a destructured function became a field of its object
- no-restricted-imports, render-posts.tsx: moved from src/posting/testUtils to the tests that use it
