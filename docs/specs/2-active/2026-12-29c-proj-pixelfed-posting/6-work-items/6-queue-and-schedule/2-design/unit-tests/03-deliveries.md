---
created: 2027-01-02
updated: 2027-01-02
---

# Unit Tests: Deliveries

## DeliveryRepository

### DeliveryRepository.begin

deliveries/tests/delivery-repository-begin.test.ts

```pseudo
in one transaction:
  if scheduledFor is set and another post's last attempt has it and that post has not failed: throw locked
  make the post publishing, or throw locked
  add the attempt with scheduledFor
```

```text
a posting time
  saves it on the attempt
by hand
  saves none
another post served that posting time
  and was published, is publishing or is unknown
    throws, and changes nothing
  and failed
    begins
  and was then sent again by hand
    begins
the same post, failed at that posting time
  begins
```

### DeliveryRepository.markFailed

deliveries/tests/delivery-repository.test.ts

```text
a fault
  saves it
begun again, or unknown, or published after
  clears it
```

### DeliveryRepository.findByPostingTime

deliveries/tests/delivery-repository-read.test.ts

```text
no attempt serves it
  gives null
one failed and another was published for it
  gives the published one
a post that served it and was then sent by hand
  gives null
two failed for it
  gives the one sent last
```
