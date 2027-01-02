---
created: 2027-01-02
updated: 2027-01-02
---

# Design Decisions And Assumptions

No decision is open. These are the choices the design made, and what it rests on.

## Choices The Design Closed

| Choice                                         | Taken                                                 | Why not the other                                                                                                       |
|------------------------------------------------|-------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------|
| One question for a group, or one for each text | One for each text                                     | A single one is cheaper, but hits an unstated limit on pictures, can mix photos up, and loses everything on one failure |
| How "Suggest another" differs                  | Mistral's last text is kept and sent, to be said anew | A higher temperature would change MistralRequestSender for culling too, and promises no difference                      |
| Where to keep who wrote a text                 | Tables of their own                                   | Columns on post and photo would have FoundGroupWriter and PostRepository know about Mistral                             |
| How a stale answer is known                    | A run's number, and a flag on each text               | Cancelling the request needs a live handle for each group, and would not help after a restart                           |
| How the page follows the writing               | The poll that follows publishing                      | A second timer would restart at every new view, and never fire while another group publishes                            |

## Choices The Build Made

| Choice                                                | Taken                              | Why not the other                                                            |
|-------------------------------------------------------|------------------------------------|------------------------------------------------------------------------------|
| What is sent when a suggestion comes under the dialog | The texts as they were when asked  | The newest would publish text that nobody read                               |
| "Undo suggestion" while Mistral writes                | Hidden                             | TextRepository.undo does nothing then, and the wireframe shows no such button |

## Assumptions

- The model follows the instruction to leave out trending tags that do not fit. If it adds them all, the question asks which fit first, or HashtagLine caps them.
- Asking for other words at temperature 0 gives a different text. If it comes back the same, JsonQuestion (Shared) gains a temperature.
- Five requests for a group of four photos stay within Mistral's rate limit, with two groups at once. If not, the limit drops to one group.
