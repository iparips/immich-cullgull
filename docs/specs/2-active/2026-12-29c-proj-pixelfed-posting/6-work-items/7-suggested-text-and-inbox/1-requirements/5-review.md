---
created: 2027-01-02
updated: 2027-01-02
---

# Requirements Review Notes

## Requirements Review

2027-01-02. Verdict: not ready, with 10 findings. All are fixed, so the stage is ready.

### Req-1: The Inbox could never show why Mistral failed on a new group [fixed]

A new group without text has no caption, and that problem came first in the order of reasons.

Fixed: Mistral's failure now comes before a problem, and counts while a text it was to write is empty.

### Req-2: The check of trending tags sent the tester to a page without them [fixed]

Pixelfed shows them to administrators alone, in the source of both versions.

Fixed: the log lists the tags Cullgull read, and the check compares with that.

### Req-3: "Suggest another" would probably return the same text [fixed]

MistralRequestSender (Shared) fixes the temperature at 0.

Fixed: another suggestion has to use other words, and the References name the fixed temperature.

### Req-4: Some groups had no stated behaviour when opened [fixed]

Nothing was said of a group made with the tick off and opened later, or of a photo that "Reorder" brings within the server's limit.

Fixed: the table of moments covers both.

### Req-5: "Photos in no group" did not say whether photos published before count [fixed]

PostsView (Posting) lists them apart from the loose ones.

Fixed: the line counts what the bar shows beside Ungrouped.

### Req-6: The check on the boat's name demanded more than the requirements promise [fixed]

They say that descriptions guide the text, not that a name appears.

Fixed: the check asks for what the description says.

### Req-7: The setup did not cover the checks [fixed]

The first check used up every photo, and a cropped one was never looked at.

Fixed: the setup holds six photos and no cropped one.

### Req-8: "Nothing is sent again by itself" conflicted with the request sender [fixed]

MistralRequestSender (Shared) tries twice more on a passing error.

Fixed: the rule starts once those tries have failed.

### Req-9: Two project files did not know about the trending tags [fixed]

4-components.md had no arrow from drafting to pixelfed and accounts, and 5-shared-data.md did not list this feature as a user of the account.

Fixed: both do, in a commit of their own.

### Req-10: The assumptions were long [fixed]

Each ran to three sentences or more.

Fixed: each holds two or three short ones.
