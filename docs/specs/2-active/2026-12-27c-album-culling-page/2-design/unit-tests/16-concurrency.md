---
created: 2026-12-27
updated: 2026-12-27
---

# Concurrency Tests

## ConcurrencyLimiter

### run

Test file: src/concurrency/tests/concurrency-limiter.test.ts

```text
start taskFn when fewer than limit are running, else queue it
when a task settles, start the next in the queue
```

```text
fewer tasks running than the limit
  starts the task at once
limit reached
  holds the task until one finishes, then starts in the order given
a task rejects
  rejects its own promise and starts the next
```
