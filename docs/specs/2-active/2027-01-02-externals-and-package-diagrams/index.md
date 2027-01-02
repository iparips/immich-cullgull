---
created: 2027-01-02
updated: 2027-01-02
---

# Say what each class reaches outside, and draw each package

## Status

Active.

| Stage        | Reviewed   | Findings                                                          |
|--------------|------------|-------------------------------------------------------------------|
| Requirements | 2027-01-02 | 8: 8 fixed                                                        |
| Design       | skipped    | Only comments change, and the requirements give their exact form  |
| Build        | no         |                                                                   |

Each class that reaches something outside the process says so in a header. Each package's index draws its key classes. Only comments change, and one line of AGENTS.md.

- [1-requirements.md](1-requirements/1-requirements.md) - why, which classes and packages, and what each comment holds
- [2-decisions.md](1-requirements/2-decisions.md) - one decision, taken by default, and the assumptions
- [3-acceptance-criteria.md](1-requirements/3-acceptance-criteria.md) - the checks to run by hand once it is built
- [4-review.md](1-requirements/4-review.md) - what the requirements review found and how each finding was settled
- [1-review-prompt.md](3-build/1-review-prompt.md) - starts the build's review session
- [2-handoff-to-review.md](3-build/2-handoff-to-review.md) - what the builder hands to the review session
