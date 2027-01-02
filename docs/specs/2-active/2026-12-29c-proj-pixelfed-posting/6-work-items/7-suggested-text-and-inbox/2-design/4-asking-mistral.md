---
created: 2027-01-02
updated: 2027-01-02
---

# Asking Mistral

When GroupDrafter (Posting, new) asks, what the questions say, and what a failure leaves.

## Table of Contents

1. [When It Asks](#when-it-asks)
2. [One Text In A Question](#one-text-in-a-question)
3. [The Question For Alt Text](#the-question-for-alt-text)
4. [The Question For The Caption](#the-question-for-the-caption)
5. [What Goes Into Both](#what-goes-into-both)
6. [Trending Tags](#trending-tags)
7. [When It Fails](#when-it-fails)
8. [Logging](#logging)

## When It Asks

Each method reads a DraftPlan (Posting, new) first. That is null for a post that is locked, has no photo, or has no account to give limits, and then nothing is asked.

| Call                      | From                                  | Texts it asks for                                                                                       |
|---------------------------|---------------------------------------|---------------------------------------------------------------------------------------------------------|
| GroupDrafter.draftMade    | POST /api/posts, once Immich answered | The caption and alt texts with no row, or untouched                                                     |
| GroupDrafter.draftOpened  | POST /api/posts/{id}/opened           | For a new post, the same. For one drafted before, the alt texts of photos it has not seen               |
| GroupDrafter.draftAdded   | POST /api/posts/{id}/photos           | For a post drafted before, the alt texts of the photos just added that have no row, or are untouched    |
| GroupDrafter.draftAnother | POST /api/posts/{id}/suggestions      | The caption, and every alt text that is not typed                                                       |
| GroupDrafter.draftAgain   | The same, from "Try again"            | What is still awaited. Nothing when the post is not failed, as when its texts were typed in another tab |

- Drafted before means that has_written is set, or that the state is not idle.
- The first three ask only with the tick on and a key set. GroupDrafter.draftOpened still marks every text it found as seen, so turning the tick on later sends nothing that was opened.
- The first three never start anything for a failed post with a text still awaited. They add their texts to what "Try again" asks for.
- For a post being written, they add their texts to the run that is under way.
- GroupDrafter.draftAnother and GroupDrafter.draftAgain throw PostingRefusal.noMistral (Posting, new) without a key.

## One Text In A Question

DraftRunner (Posting, new) writes the alt texts first, one question with one picture each, then the caption from text alone. A group of four photos makes five requests.

- Mistral [publishes no number](https://docs.mistral.ai/resources/known-limitations) of pictures a question may hold, and a server may take 20 photos in a post.
- One answer can only be about the one picture sent, as ScreenshotReader (Culling) relies on.
- A failure midway keeps what was written, and "Try again" pays only for the rest.

Two groups are written at once, and others wait their turn in the state writing. Each question has 120 seconds, with the two more tries that MistralRequestSender (Shared) makes.

## The Question For Alt Text

The picture is PreparedPhotoReader.read (Posting) as a data URL, so a crop shows and no place or date goes along. It is made from Immich's preview, far below Mistral's 20 MB. The text beside it is JSON: title, description, longestText and lastText.

```text
Write alt text for this photo, for people who cannot see it. Say what it shows in one or two plain
sentences, without "photo of". Use the description when it says more than the picture shows. Name a
place, a person or a date only if the title or the description does. Write Australian English, in at
most longestText characters. If lastText is given, say it in other words.
```

The answer is {altText: string}.

## The Question For The Caption

Text alone, as JSON: title, photos with description and altText in order, trendingTags, longestText and lastText.

```text
Write a caption for a post of these photos, in the voice of the person who took them: one to three
short sentences, with no hashtags in it. Then list hashtags. Take every one of trendingTags that fits
what the photos show, spelt as given, and leave out the others, however popular. A trending tag that
names a place, a person or an event fits only if the title or a description names it. Add five to
eight of your own. Name a place, a person or a date only if the title or a description does. Write
Australian English. Caption and hashtags together take at most longestText characters. If lastText is
given, say it in other words.
```

The answer is {caption: string, hashtags: string[]}. HashtagLine.build (Posting, new) makes the last line, after an empty one.

- It takes off each leading #, drops a tag holding anything but letters, digits and underscores, or digits alone, and keeps the first of two that differ only in case.
- With none left, the caption has no last line.

## What Goes Into Both

- title: the group's own, or the last part of its tag.
- description: DescriptionReader.readDescription (Posting, new), read anew for each question.
- lastText: last_suggestion, also when it was undone or changed since. This makes "Suggest another" differ, since MistralRequestSender (Shared) fixes the temperature at 0. Text the user typed is not sent as lastText. Alt text they typed goes to the caption's question.

## Trending Tags

TrendingTagFinder.findTags (Posting, new) opens the session of the connected account, and TrendingTagReader.readTags (Posting, new) asks GET /api/v1.1/discover/posts/hashtags. Without access, or on any error, it gives no tags and logs why. The caption is then written without them.

## When It Fails

An answer that is null, lacks a field or is blank counts as a failure. Text over a limit does not, since the page already says so.

| Cause                                          | What the page says                                                     |
|------------------------------------------------|------------------------------------------------------------------------|
| No answer, a timeout, or status 429 and 5xx    | Mistral did not answer. Try again, or type it.                         |
| 401                                            | Mistral rejected the API key. Check MISTRAL_API_KEY in .env.           |
| Another status                                 | The message of MistralError (Shared), which holds Mistral's own reason |
| An answer that cannot be used                  | Mistral gave no text that can be used. Try again, or type it.          |
| Immich could not give a photo or a description | The message of ImmichError (Shared)                                    |
| Cullgull stopped                               | Cullgull stopped while Mistral was writing. Try again, or type it.     |
| Anything else                                  | Something went wrong. The server log names the error.                  |

The run ends at the first failure on a text still awaited, and the texts not written stay awaited.

## Logging

No text, title, file name or description is logged, and no key.

| Priority | Point                         | Level | Message shape                                                      |
|----------|-------------------------------|-------|--------------------------------------------------------------------|
| 1        | DraftRunner.run, on a failure | WARN  | Text not written: post {id}, {error name}, status {status or none} |
| 2        | TrendingTagFinder.findTags    | WARN  | Trending tags not read: {error name}, status {status or none}      |
| 3        | GroupDrafter.recover          | WARN  | Text cut off by the last stop: {count} posts. Only when above 0    |
| 4        | DraftRunner.run, when done    | INFO  | Text written: post {id}                                            |
| 5        | TrendingTagFinder.findTags    | INFO  | Trending tags read: {tags, comma separated}                        |
