---
created: 2026-12-28
updated: 2026-12-28
---

# Decisions

No decision is open.

## Assumptions

- The browser draws hundreds of newly culled photos without a noticeable wait. Changing the marks is quick: 500 of 2,000 photos took about 35 ms in a test without drawing. If the manual check lags, CullSession needs a call that marks many in one change.
