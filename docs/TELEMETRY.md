# Telemetry and success measures

Algebra events stay in the practice tab. The separate Teacher Lab passes seat, expression choice and numeric total between tabs in one browser profile. There is no application endpoint for student responses. Resetting the board closes the current channel. The pilot sliders use simulated inputs independent of both streams.

| Event | Logged when | Fields |
| --- | --- | --- |
| `answered` | A student checks an answer | question, idea, correct, mistake type, original or new numbers |
| `help_eligible` | The miss limit is reached | question, idea |
| `help_shown` | A film is offered or asked for | question, idea, film |
| `retry_started` | A question first advances to new numbers after playback or the transcript fallback | question, idea, version |
| `film_finished` | It plays to the end | question, idea |
| `film_skipped` | It closes early | question, idea |
| `strategy_selected` | The learner chooses or changes an explanation for $60 | question, visits/rates/other, version. Excluded from scored attempts |
| `way_chosen` | A student picks a tool | tool |

A pilot would also need lesson start and end, quiz scores and teacher settings.

## Proposed pilot measures
- **Recovery rate (main):** include every student at their first eligible question, in the class originally assigned. Count a success if they solve its fresh item within two valid attempts. Declining help or leaving before a correct retry stays in the denominator. Report missing responses separately.
- **Learning:** next quiz score on the same idea.
- **Finish rate:** `film_finished` divided by `help_shown`.
- **Lesson time:** median, against the current lesson.
- **Teacher use:** pilot teachers with films still on after four weeks.

## Local practice counters
The five-question lesson describes one session. It counts a recovery opportunity when `retry_started` fires, once per question. Only the first two valid answers on that fresh item can earn recovery. Replaying help never restarts the window. A correct assisted answer counts as solved but cannot earn first-try credit. Film completion uses every `help_shown` as the denominator, including dismissed offers. These counters cannot estimate the effect of the intervention.

## A fair comparison
Analyze all eligible students by assigned group, whether or not they play a film. Both groups get the new-number question after the miss limit. Only one group is offered a film. Without that, recovery could rise simply because students get another try.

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
