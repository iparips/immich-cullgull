---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: What The Queue Keeps

## ApprovedPhotos

### ApprovedPhotos.describeChange

queue/tests/approved-photos.test.ts

```text
the same pictures in another order, or with another file name or tag
  gives null
one joined, one left, or one has another picture version
  says which
one joined and one left
  says that the photos changed
no photo now
  says that none is in the album
```

## QueueRepository

queue/tests/queue-repository.test.ts

### QueueRepository.add and QueueRepository.remove

```text
added
  goes last
added again
  keeps its place, takes the new photos, and has not been edited
had left with a reason
  deletes the reason
removed with a reason
  lists the reason with its time
removed without one
  lists none
removed when it is not queued
  saves no reason
failed before, and then added
  keeps the ID of that attempt
```

### QueueRepository.arrange

```text
every queued group
  gives that order
one that is not queued, or is named twice
  leaves it out
one queued group is not named
  goes last
```

### QueueRepository.markEdited and QueueRepository.dismiss

```text
a queued group
  markEdited saves the time
one that is not queued
  markEdited changes nothing
dismissed
  is not listed any more
```

## TurnRepository

queue/tests/turn-repository.test.ts

### TurnRepository.open

```text
no turn before
  saves it, and counts from now
an open turn
  replaces it
the one before ended as unsent
  keeps since when the trouble lasts
the one before was published
  starts with no trouble
the database refuses the second statement
  saves neither
```

### TurnRepository.saveTry, saveNextTry, saveTrouble, isOpen and end

```text
the turn is open
  each saves its fields
  saveTrouble keeps the first time, and takes the newest words
  saveTry clears what the turn waited for
the turn has ended, or is for another posting time
  none changes anything, and isOpen is false
```

## QueueStateRepository

### QueueStateRepository.find and QueueStateRepository.save

queue/tests/queue-state-repository.test.ts

```text
nothing saved
  gives a Queue that runs, with nothing counted and no account
saved twice
  gives the second
```
