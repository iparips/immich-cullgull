---
created: 2026-12-29
updated: 2026-12-31
---

# Tasks and Docs

Each commit leaves `bun run build` green on its own. Sub-specs 1 and 2 are built first, so no line numbers exist yet for what this one changes. Every class named here is Posting's and new, unless the interfaces say it changes. [interfaces](interfaces/1-index.md) names each class and file.

1. Add the new Pixelfed requests, with aFakePixelfedServer.
2. Add migration 3 and src/posting/deliveries.
3. Lock posts against a refresh: PostRepository.saveFound and GroupRefresher (Posting).
4. Add LostPostFinder, UnknownPostChecker and PublishingLogger (Posting, new).
5. Add PublishGuard, AttemptRunner and PostPublisher (Posting, new), with crash-recovery.test.ts.
6. Add the routes, the view's new fields and their wiring. src/main.ts calls UnknownPostChecker.recover (Posting, new) after Bun.serve.
7. Add the button, the dialog and the history.
8. Change the docs, as below.

As in sub-spec 1, a package's index.ts arrives in the commit that first imports it.

After commit 7, try the page against the made-up Immich of [sub-spec 2](../../2-groups-and-captions/2-design/3-tasks-and-docs.md) and a made-up Pixelfed: a small Bun script, outside the repo, with the routes aFakePixelfedServer answers. ServerAddress.parse (Posting) takes only https addresses, so write the account row, with an http server, straight into the trial's database. Seal its token with TokenCipher (Posting). Stop the trial's container while the script holds back its answer to the final request, start it again, and count the posts the script holds.

## docs/user/posting/index.md

The first paragraph becomes: "The Posts page publishes groups of your photos to Pixelfed, when you press a button. It is optional, and works only on the computer Cullgull runs on." Before "What Is Kept":

```markdown
## Publishing

Press "Publish", check the account and the number of photos, then press "Publish now". You can close the page while it works. Every post is public. To take one back, delete it on Pixelfed.

A tag makes one post, ever. Once published, the group moves to the history, which keeps its caption and a link. Photos you tag with it later are not posted, and the history says how many there are. Give them a new title, such as lisbon-trams-2, or a new month.

## When Publishing Goes Wrong

- Failed: your server refused the post, and nothing was published. The page shows what the server said. Put it right, then press "Publish" again.
- Unknown: Cullgull did not hear whether the post was made, or was stopped half-way. It looks through your recent posts for the photos. If the post is there, it moves to the history. If not, you can publish again.

A post stays unknown while Cullgull cannot be sure, since a late post is better than two. Press "Check again" when the page suggests it, usually after ten minutes. It must be connected to the account the post went to.

If "Check again" keeps saying it is not sure, look at your account on Pixelfed.
```

The first table row under "What Is Kept" becomes "The account, with its access encrypted, your captions and alt text, and the history". Its last cell becomes "You connect again, and published groups show as new. Do not publish them twice."

## README.md

- Ways to Use It, under Other Jobs: "- Post photos to Pixelfed: tag them in Immich, type a caption, and publish them as one post. See [Posting to Pixelfed](docs/user/posting/index.md)."
- What Leaves Your Computer, replacing sub-spec 1's last sentence: "Connecting a [Pixelfed account](docs/user/posting/index.md) sends your server the name Cullgull and the address of the Posts page. Publishing sends it the photos, caption and alt text of the group you chose, and only when you press "Publish now". The photos carry camera details, but no place or date."

## AGENTS.md

In the Bun bullet, "groups, photos and posts-view in src/posting" becomes "groups, photos, posts-view, deliveries and publishing in src/posting". A new bullet: "Before changing src/posting/publishing or src/posting/deliveries, read [how double posts are prevented](docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing/2-design/2-double-posts.md)." Fix that link when the spec is archived.
