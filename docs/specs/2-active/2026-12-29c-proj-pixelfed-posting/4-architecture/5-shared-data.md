---
created: 2027-01-01
updated: 2027-01-02
---

# Shared Data

What two or more features of posting use, and the one package in [4-components.md](4-components.md) that keeps it. Every other package asks that one.

| Data                                            | Kept by     | Added by                 | Also used by                                             |
|-------------------------------------------------|-------------|--------------------------|----------------------------------------------------------|
| Pixelfed account, its access and limits         | accounts    | Connecting Pixelfed      | Every later feature                                      |
| Album to post from                              | groups      | Groups and captions      | Ungrouped, Queue and schedule, Settings                  |
| Groups, their photos and their text             | groups      | Groups and captions      | Every later feature                                      |
| Prepared photos                                 | photos      | Groups and captions      | Publishing, Suggested text and Inbox                     |
| Plain title of a group                          | groups      | Ungrouped                | Publishing, Queue and schedule, Suggested text and Inbox |
| Posts, their state, photos and links            | publishing  | Publishing               | Ungrouped, Queue and schedule, Suggested text and Inbox  |
| Which text Mistral wrote, and what was reviewed | suggestions | Suggested text and Inbox | Queue and schedule                                       |
| Whether Mistral fills in new groups             | settings    | Suggested text and Inbox | Settings                                                 |
| Posting days, time and time zone                | settings    | Queue and schedule       | Every page that shows a time                             |
| Approved groups and their order                 | schedule    | Queue and schedule       | Suggested text and Inbox                                 |
| Immich key and tag pattern                      | settings    | Settings                 | Groups and captions, Ungrouped, Queue and schedule       |

- Until Settings is built, the key comes from .env and the tag pattern is fixed in groups.
- Settings moves the album's control to its page. The choice stays in groups.
- "Already published on" and "Show published" look a photo up in the posts that publishing keeps, by its ID in Immich.
- The database holds all of it, but the prepared photos, which are files.
