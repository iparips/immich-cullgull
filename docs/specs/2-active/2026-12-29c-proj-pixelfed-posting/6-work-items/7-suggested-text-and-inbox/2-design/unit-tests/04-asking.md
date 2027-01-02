---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Asking

Test files are in src/posting/drafting/tests, unless a path says otherwise.

## Table of Contents

1. [DescriptionReader.readDescription](#descriptionreaderreaddescription)
2. [TrendingTagReader.readTags](#trendingtagreaderreadtags)
3. [PostingRefusal.noMistral and PostChecker.listSentPhotos](#postingrefusalnomistral-and-postcheckerlistsentphotos)
4. [DraftAnswer.readAltText, readCaption](#draftanswerreadalttext-readcaption)
5. [HashtagLine.build](#hashtaglinebuild)
6. [AltTextWriter.write](#alttextwriterwrite)
7. [CaptionWriter.write](#captionwriterwrite)
8. [TrendingTagFinder.findTags](#trendingtagfinderfindtags)
9. [DraftFailure.describe](#draftfailuredescribe)

## DescriptionReader.readDescription

Test file: src/posting/immich/tests/description-reader.test.ts

```text
photo with a description: gives it
description absent or blank: gives null
```

## TrendingTagReader.readTags

Test file: src/posting/pixelfed/tests/trending-tag-reader.test.ts

```text
list of tags: gives each hashtag in order, asked for with the token
entry without a hashtag: is left out
answer that is no list: throws PixelfedError
```

## PostingRefusal.noMistral and PostChecker.listSentPhotos

The first is covered by GroupDrafter.draftAnother in [06-drafting.md](06-drafting.md). The second changes its type alone, and its tests stay.

## DraftAnswer.readAltText, readCaption

Test file: draft-answer.test.ts

```text
alt text with spaces around it: gives it trimmed
blank, missing, null or no text: throws UnusableAnswer
caption with hashtags: ends in an empty line and the hashtags
caption whose hashtags are no list of texts: throws UnusableAnswer
```

## HashtagLine.build

Test file: hashtag-line.test.ts

```text
tags with and without #: each has one
tag with a space or a hyphen, or digits alone: is dropped
two that differ only in case: keeps the first
tag in another script: is kept
none left: gives an empty text
```

## AltTextWriter.write

Test file: alt-text-writer.test.ts

```text
sends the prepared picture with the title, the description and the limit
photo without a description: sends none
text Mistral wrote before: is sent as lastText
```

## CaptionWriter.write

Test file: caption-writer.test.ts

```text
sends the title, each sent photo's description and alt text in order, the trending tags and the limit, and no picture
caption the user typed: is not sent, and Mistral's last one is
```

## TrendingTagFinder.findTags

Test file: trending-tag-finder.test.ts

```text
connected account: gives the tags, and logs them
access that cannot be opened: gives none, and asks nothing
server that refuses: gives none, and logs the name and status of the error alone
```

## DraftFailure.describe

Test file: draft-failure.test.ts

```text
each cause in the table of the design: gives its message
```

The causes are a MistralError without a status, with 401, with 503 and with 400, a TimeoutError, an UnusableAnswer, an ImmichError and another error.
