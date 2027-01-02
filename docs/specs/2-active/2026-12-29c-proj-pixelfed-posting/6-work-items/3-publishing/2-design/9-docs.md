---
created: 2027-01-02
updated: 2027-01-02
---

# Docs

The text each doc gains. Ungrouped changes some of the same files first, so fit these around what it left.

## docs/user/posting/index.md

The first paragraph becomes: "The Posts page publishes groups of your photos to Pixelfed, when you press a button. It is optional, and works only on the computer Cullgull runs on." Before "What Is Kept":

```markdown
## Publishing

On a group's page, press "Publish now". Check the account and the number of photos, then press "Publish now" again. You can close the page while it works. Every post is public. To take one back, delete it on Pixelfed.

- A tag makes one post, ever. Once published, the group moves to the History.
- Photos you tag with it later are not posted. Nor are those past the number your server takes. The History says how many there are. Give them another tag, such as cullgull/2026-12/lisbon-trams-2.
- A photo can go out again in another group. That group's page shows the day of each earlier post, with a link to it.

## The History

It holds every published post, with its caption as it was sent, and a link to it on Pixelfed. Its pictures come from Immich, so a photo you delete there is missing here.

## When Publishing Goes Wrong

- Failed: nothing was published, and the group's page says why. Put it right, then press "Publish now" again.
- Unknown: Cullgull did not hear whether the post was made, or was stopped half-way. It looks through your recent posts for the photos. If the post is there, the group moves to the History. If not, you can publish again.

A post stays unknown while Cullgull cannot be sure, since a late post is better than two. Press "Check again" when the page suggests it, usually after ten minutes. Cullgull must be connected to the account the post went to.

If "Check again" keeps saying it is not sure, look at your account on Pixelfed.
```

Under "Choosing What to Post", the line on a photo in two groups becomes: "A group cannot be published while one of its photos is in another group that is not published, or has a tag below the title. The page names the photo."

Under "What Is Kept", two rows change:

| File                         | Holds                                                                               | If you delete it                                                               |
|------------------------------|-------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| state/posting/posting.sqlite | The account, with its access encrypted, your captions and alt text, and the History | You connect again, and published groups show as new. Do not publish them twice |
| state/posting/prepared/      | The JPEGs to send, until their post is published                                    | They are made again when needed                                                |

In "Connecting Your Account", the warning on deleting the database gains: "Published groups then show as new, so do not publish them twice."

## README.md

- Ways to Use It, under Other Jobs: "- Post photos to Pixelfed: group them by tag, type a caption, and publish them as one post. See [Posting to Pixelfed](docs/user/posting/index.md)."
- What Leaves Your Computer, after what connecting a Pixelfed account sends: "Publishing sends it the photos, caption and alt text of the group you chose, and only when you press "Publish now". The photos carry camera details, but no place or date."

## AGENTS.md

- In the Bun bullet, "groups, photos and posts-view in src/posting" becomes "groups, photos, posts-view, deliveries and publishing in src/posting".
- A new bullet: "Before changing src/posting/publishing or src/posting/deliveries, read [how double posts are prevented](docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/6-work-items/3-publishing/2-design/2-double-posts.md)." Fix that link when the spec is archived.

## With Ungrouped

Under "Choosing What to Post" in docs/user/posting/index.md, after the bullet on an old tag's caption:

```markdown
- Published photos are left out of Ungrouped. Tick "Show published" to pick one for another group. Its earlier post stays as it is.
- A published group is closed: its photos and its slug cannot be used for another post. A photo you gave its tag too late is under Ungrouped. Group it again, and the old tag comes off.
```

In "Publishing", "Give them another tag, such as cullgull/2026-12/lisbon-trams-2." becomes "They are under Ungrouped, to put in another group."

## The Project's Architecture

These change in a commit of their own, in docs/specs/2-active/2026-12-29c-proj-pixelfed-posting/4-architecture:

- 1-architecture.md: "Of posting, the sign-in to Pixelfed, the groups with their text, and publishing them are built. Mistral so far only summarises screenshots, for culling." Ungrouped may have changed it first.
- 3-containers.md: in "Partly built", "the groups with their text" becomes "the groups with their text, and the History".
- 4-components.md: Publishing loses "new" in its label, and moves from the class designed to built.
