# Telemetry and success measures

In the prototype, events stay in the browser tab and are never sent.

| Event | Logged when | Fields |
| --- | --- | --- |
| `answered` | A student checks an answer | question, idea, correct, mistake type, original or new numbers |
| `help_eligible` | The miss limit is reached | question, idea |
| `help_shown` | A film is offered or asked for | question, idea, film |
| `film_finished` | It plays to the end | question, idea |
| `film_skipped` | It closes early | question, idea |
| `way_chosen` | A student picks a tool | tool |

A pilot would also need lesson start and end, quiz scores and teacher settings.

## Measures
- **Recovery rate (main):** of students who become eligible for help, the share who solve the question with new numbers within two tries.
- **Learning:** next quiz score on the same idea.
- **Finish rate:** `film_finished` divided by `help_shown`.
- **Lesson time:** median, against the current lesson.
- **Teacher use:** pilot teachers with films still on after four weeks.

The prototype's on-page counter uses `help_shown` as its base, because everyone here is offered a film.

## A fair comparison
Both groups get the new-number question after the miss limit. Only one group is offered a film. Without that, recovery could rise simply because students get another try.

- Assign by class, within the same teacher where possible
- Compare prior scores
- Agree sample size and the smallest quiz gain worth shipping before launch

| Recovery | Quiz | Action |
| --- | --- | --- |
| Up | Up | Expand to the next unit |
| Up | Flat | Learning did not last. Rework before expanding |
| Flat | Up | Check the measure and interview teachers |
| Flat | Flat | Stop and return to discovery |

## Privacy
No names or free text in events. Linking to quizzes needs a pseudonymous ID, joined to rosters only under a district agreement.
