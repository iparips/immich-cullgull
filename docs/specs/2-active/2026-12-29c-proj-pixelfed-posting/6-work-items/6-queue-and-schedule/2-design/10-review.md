---
created: 2027-01-02
updated: 2027-01-02
---

# Review Of The Design

Two cold reviews on 2027-01-02 found 21 things, and all are fixed. The second read the whole design with those fixes in, and found no hole in the rules on turns, retries and double posts. Nobody reviewed the fixes to its own findings.

## The First, Before The Join To Suggested Text And Inbox

### Des-1: The step types and two folder names failed the lint rules [fixed]

TurnStep is a union of plain types in one file, and the inner folders are named queueing.

### Des-2: Two groups that failed at one posting time could not be told apart [fixed]

DeliveryRepository.findByPostingTime gives the one sent last.

### Des-3: An attempt that outlived its turn was never settled [fixed]

QueueReconciler.dropSent settles it, and each queued group keeps its last attempt at the approval.

### Des-4: A post left publishing had no rule [fixed]

It waits, as rule 5, and TurnTrier passes over a locked group without taking it out.

### Des-5: Construction sites and types were missing [fixed]

7-server.md declares each factory's parts and what it gives. QueueApprover is built in ScheduleFactory. Publishing.buildRequest and PageBar.isOpenQueued are typed.

### Des-6: The view lacked the fault, and two errors looked alike [fixed]

DeliveryView has the fault. In the prepare step an error with a code is the server's fault, and any other the group's.

### Des-7: The list of time zones could leave out the browser's own [fixed]

It always holds that one.

### Des-8: The join to Suggested text and Inbox was not designed [fixed]

Their design is on main since. 09-joining.md designs it, with its interfaces, tests and pictures.

### Des-9: The test plan lacked headings [fixed]

Each named method has one, or a line that says where it is covered.

### Des-10: The wireframes did not follow the format [fixed]

Each is embedded with its state, and the missing views are drawn. The problem reads "Write a caption."

### Des-11: Source lines had drifted [fixed]

All six are right again.

### Des-12: The page on double posts would go stale [fixed]

07-docs.md holds its new text.

### Des-13: Two statements disagreed or left something out [fixed]

Approving again counts as done with the text. TurnRepository.saveTry clears what the turn waited for.

### Des-14: Some methods were named without their class [fixed]

Each has its class.

## The Second

### Des-15: The warning on expiring access had no method [fixed]

QueueText has one for it, and for each other sentence that lacked one.

### Des-16: Some behaviour had no named test [fixed]

The order of the Inbox, the hidden "Not published." and the buttons of unknown groups have cases.

### Des-17: Some tests that break were not listed [fixed]

06-tasks.md lists each one, and aPublishingSide says what more it gives back.

### Des-18: The page on double posts kept four stale places [fixed]

07-docs.md covers them.

### Des-19: Labels in two pictures differed from the page [fixed]

They read as the code writes them, and one picture says that it joins two states.

### Des-20: A code fence and four link labels were wrong [fixed]

Fixed.

### Des-21: Six methods were named without their class [fixed]

Each has its class.
