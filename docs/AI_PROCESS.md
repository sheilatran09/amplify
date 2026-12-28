# AI process

Sheila Tran set direction and judged results. Claude (Anthropic) researched, coded, produced the films and ran the reviews.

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
| Hiring product leader | Overclaims and weak product thinking | The main measure had no fair comparison |
| Struggling student and busy teacher (simulated) | Where each would give up | The setting had to be made on 32 devices, so it moved into the link |
| Frontend and accessibility tester | Bugs with keyboard, zoom, no 3D and failed films | See below |

<!--QA-->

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
