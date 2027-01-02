---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Settings And The Migration

## PostingTimesReader

### PostingTimesReader.read

settings/tests/posting-times-reader.test.ts

```text
days out of order and given twice
  gives each once, ascending
no day
  gives an empty list
a day of 7, a time of 24:00, a time of 9:00, a zone called Mars/Base, or a body with no days
  throws BadRequest
```

## PostingTimesRepository

### PostingTimesRepository.find and PostingTimesRepository.save

settings/tests/posting-times-repository.test.ts

```text
nothing was saved
  gives null
saved twice
  gives the second
```

## ZoneClock

### ZoneClock.readWallMs and ZoneClock.findMoment

settings/tests/zone-clock.test.ts

```text
readWallMs
  gives what Paris shows in winter and in summer
findMoment
  an ordinary time
    gives the moment that shows it
  02:30 in Paris on 28 March 2027, which is skipped
    gives 01:00 UTC, when the clock jumps
  02:15 on Lord Howe Island on 3 October 2027, where the jump is half an hour
    gives 15:30 UTC the day before
  02:30 in Paris on 31 October 2027, which comes twice
    gives the first, 00:30 UTC
```

## PostingCalendar

### PostingCalendar.findNext and PostingCalendar.listNext

settings/tests/posting-calendar.test.ts

```text
no times saved, or no day chosen
  findNext gives null, and listNext nothing
18:00 on Mondays in Paris
  before 18:00 on a Monday gives that day
  at 18:00 exactly gives the next week
  across the change to summer time keeps 18:00
after the first 02:30 of a day that has two
  gives the day after
Monday and Friday
  listNext gives them in turn
a day that is already Tuesday in Sydney and still Monday in UTC
  goes by Sydney's day
```

## PostingSchema

### PostingSchema.migrate

store/tests/posting-schema.test.ts, which changes

```text
a database at the version before
  gains the five tables, attempt.scheduled_for and delivery.fault
  keeps its deliveries and attempts, with null in both
```
