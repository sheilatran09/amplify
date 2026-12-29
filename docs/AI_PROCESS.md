# AI process

Sheila Tran directed the prototype. Claude assisted with the original research, coding, Algebra films and reviews. ChatGPT/Codex assisted with the [age-specific films](https://github.com/sheilatran09/amplify/pull/8), [teacher rehearsal](https://github.com/sheilatran09/amplify/pull/9) and [case study](https://github.com/sheilatran09/amplify/pull/10), including implementation, documentation and automated checks.

## What runs at lesson time

No live generative tutor is connected. Kokoro speech is embedded in the exported movies. Optional browser read-aloud is separate. The local teacher assistant draws on 12 addition, 14 Algebra and 15 calculus phrases. These are authored examples, not a validation sample.

A phrase such as “I multiplied $15 by 4 then I added $20” exposed a false suggestion. A new rule abstains on mixed multiplication and addition in Algebra. This conservative choice can also withhold helpful suggestions. Before a pilot, have teachers independently annotate consented and de-identified explanations, separate training and evaluation examples, and review false suggestions and abstentions by topic and language. Human review remains necessary.

## Original production record

## Pipeline
| Step | Output | Check before moving on |
| --- | --- | --- |
| 1. Frame | Problem statement from classroom experience | Claims match what the teacher did |
| 2. Research | Competitor notes with links | Each claim opens to a source |
| 3. Rules | `src/engine.js` | Tests cover every answer and mapped mistake |
| 4. Films | Script to narration to 3D to captions | Speech recognition compares audio with script |
| 5. Experience | Lesson, 3D scale, plan | Browser tests at desktop and phone sizes |
| 6. Review | Four independent reports | Findings confirmed in code before changing it |
| 7. Release | Pull request, then deployment | Tests must pass |

## Reviewers
Each reviewer was a separate AI agent with its own role. None had helped build the work, and none could edit it.

| Reviewer | Asked to find | Most useful finding |
| --- | --- | --- |
| Math and curriculum teacher | Math errors, weak teaching, misdiagnosed answers | One question accepted the wrong gym's cost |
| Product leader | Overclaims and weak product thinking | The main measure had no fair comparison |
| Struggling student and busy teacher (simulated) | Where each would give up | The setting had to be made on 32 devices, so it moved into the link |
| Frontend and accessibility tester | Bugs with keyboard, zoom, no 3D and failed films | Ten confirmed bugs, listed below |

### Bugs found in testing, all fixed
1. A failed 3D download left an empty workspace. It now shows the table
2. Keyboard focus was lost in four places
3. The Next button could land off screen
4. Double-clicks opened a film or logged two misses
5. Holding Enter skipped ahead
6. A missing caption file was reported as a missing film
7. Three colors had too little contrast
8. The menu covered focused controls on small phones
9. Printing the plan dropped three cards
10. The process page was still a placeholder

Not covered: a real screen reader, Safari, Firefox or school Chromebooks.

## Third review, December 29

After the Codex additions, four reviewers read the whole site again: a tester, a math teacher, a design director, and a product leader who also acted as a student and a teacher.

| Found | Changed |
| --- | --- |
| The film's follow-up question gave away the live answer | It now appears only after the film ends, when new numbers are due |
| Two "new number" answers matched an earlier answer | New prices, and tests for all ten answers |
| The film said $60 always means a missing fee | Recorded again to name both causes |
| The right fee with the wrong price got a vague hint | It has its own hint |
| One hint and one helper showed the answer | Both now stop one step short |
| The home page repeated tools from other pages | It is one path: lesson, teacher view, why |
| Simulated pilot numbers read like results | Labeled as made up everywhere |
| A button was unreadable, and focus was lost after submitting | Fixed, with the other confirmed defects |

## Human direction that changed the product
1. "The on-ramps don't make sense." The idea became help matched to a mistake.
2. "Put a video in the lesson after several wrong answers." This became the core feature.
3. "I hear no sound, and playback fails." The custom player was replaced with real narrated films.
4. "Explain the material, the method and the solution." Films now teach fully, and proof moved to new numbers.

## Suggestions turned down
- Cut the scroll-to-solve section. It is kept because it shows why algebra steps work.
- Remove the falling blocks. They are kept, and stop when off screen.
- Name the product "Amplify". That is another company's name, so it could mislead people.

## Limits
- AI reviewers are not users. Nothing here is evidence that students learn more.
- The listen check compares words. It cannot judge warmth or pace.
- The final math review is the teacher's responsibility.

## Tools
Claude for direction, code and review. Kokoro for narration. Whisper for the listen check. cairo and ffmpeg for films. three.js and cannon-es for 3D. GitHub and Vercel for release.
