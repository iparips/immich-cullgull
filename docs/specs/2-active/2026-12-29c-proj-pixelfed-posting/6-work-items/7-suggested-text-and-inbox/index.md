---
created: 2026-12-31
updated: 2027-01-02
---

# Suggest text with Mistral, and list what needs the user

## Status

Active.

| Stage        | Reviewed   | Findings               |
|--------------|------------|------------------------|
| Requirements | 2027-01-02 | 10: 10 fixed           |
| Design       | 2027-01-02 | 14: 14 fixed           |
| Build        | 2027-01-02 | 6: 3 fixed, 3 rejected |

Mistral writes a caption, hashtags and alt text for each group, and the user reviews them. The Inbox lists what needs the user. Part of [posting to Pixelfed](../../index.md).

- [1-requirements.md](1-requirements/1-requirements.md) - what it does
- [2-acceptance-criteria.md](1-requirements/2-acceptance-criteria.md) - the checks to run by hand
- [3-decisions.md](1-requirements/3-decisions.md) - three settled decisions: groups that are ready, groups from before, and the language
- [4-what-mistral-gets.md](1-requirements/4-what-mistral-gets.md) - what is sent, what comes back, and the trending tags
- [5-review.md](1-requirements/5-review.md) - what the review of the requirements found
- [Its user flows](../../3-wireframes/1-index.md#inbox) - the wireframes of the Inbox, and of [reviewing groups](../../3-wireframes/1-index.md#reviewing-groups)
- [2-design.md](2-design/2-design.md) - how it works, with the packages and the sequence
- [3-keeping-text.md](2-design/3-keeping-text.md) - who may write a text, and every race
- [4-asking-mistral.md](2-design/4-asking-mistral.md) - when Mistral is asked, the questions, the trending tags and the failures
- [5-pages.md](2-design/5-pages.md) - the Inbox, a group's page and Settings
- [6-docs.md](2-design/6-docs.md) - the text the docs gain
- [7-tasks.md](2-design/7-tasks.md) - the commits in order, and the trial in a browser
- [8-decisions.md](2-design/8-decisions.md) - the choices the design closed, and its assumptions
- [Interfaces](2-design/interfaces/1-index.md) - every signature
- [Unit tests](2-design/unit-tests/01-index.md) - every test
- [Wireframes](2-design/wireframes/1-index.md) - every view that changes
- [9-review.md](2-design/9-review.md) - what the review of the design found
- [1-prompt.md](2-design/1-prompt.md) - spent: it started the session that reviewed the requirements and wrote the design
- [1-prompt.md](3-build/1-prompt.md) - spent: it started the build
- [2-review-prompt.md](3-build/2-review-prompt.md) - spent: it started the review of the build
- [3-handoff-to-review.md](3-build/3-handoff-to-review.md) - what the build changed from the design, and what it checked
- [4-review.md](3-build/4-review.md) - what the review of the build found and how each finding was settled
- [5-review-test-coverage.md](3-build/5-review-test-coverage.md) - which branches the tests reach, and the gaps
- [6-pr-description.md](3-build/6-pr-description.md) - the text of the pull request
