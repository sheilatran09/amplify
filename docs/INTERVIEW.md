# More Ways In · Interview field guide

[Start the case study](https://more-ways-in-sheila-tran.vercel.app/story) · [Teacher lab](https://more-ways-in-sheila-tran.vercel.app/classroom) · [Product plan](https://more-ways-in-sheila-tran.vercel.app/plan)

## A 30-second opening

> Imagine two students both write $60. One knows the rate but forgot the joining fee. The other included the fee but pulled the wrong rate from the table. As a teacher I want to ask one more question before I intervene. As a product manager I want to know whether that intervention helps on a new problem. More Ways In makes both decisions visible.

## A visual opening for a screen share

Start on the [homepage](https://more-ways-in-sheila-tran.vercel.app/). Ask, “If the two calculations agree today, will they still agree after one more visit?” Press the right arrow on the slider. At five visits, Leo’s rule produces $75 and Sam’s produces $70. Both are still wrong for Gym A. Its actual total would be $95. The demonstration is about comparing strategies. Move back to zero, then replay to see where the rules meet.

For an engineering conversation, open the [physics sandbox](https://more-ways-in-sheila-tran.vercel.app/how#sandbox). Contrast freely bouncing blocks with the lesson’s mathematically controlled scale. For a PM conversation, lower confidence in the film estimate on the [product plan](https://more-ways-in-sheila-tran.vercel.app/plan#priorities). Explain why reducing confidence changes the numerical ranking while dependencies still constrain the delivery sequence.

## Five-minute walkthrough

| Time | Show | Point to make |
| --- | --- | --- |
| 0:00 | [Climbing club film](https://more-ways-in-sheila-tran.vercel.app/#cinema). Enable the prediction pause and press play. | Give the interviewer a chance to spot the missing charge. Resume playback. |
| 0:40 | [First question](https://more-ways-in-sheila-tran.vercel.app/#try). Submit 60. Select the two equations in turn. | The arithmetic is deterministic. The learner supplies the strategy. The third option keeps a way out. |
| 1:25 | Submit 60 again. Play the worked example, choose **Try new numbers**, then enter 90. | The new prices are $30 plus five $12 visits. A fresh success is an immediate signal. A later check matters more. |
| 2:05 | [Teacher lab](https://more-ways-in-sheila-tran.vercel.app/classroom). Choose zero visits, then overlay A. Try Sam and ask which gym supplied each price. | At four visits both totals are $60. At zero they are $0 and $20. A teacher can distinguish the models without giving the answer. Replies are scripted. |
| 2:55 | [Exit ticket](https://more-ways-in-sheila-tran.vercel.app/classroom#tickets). Seat 1, submit 53 with 7 × 5. Seat 2, submit 54 with 12 + 6 × 7. | A correct total can hide an inconsistent expression. Verify 1 of 2 fully aligned and 4 seats pending. The first response per seat counts. |
| 3:55 | [Pilot](https://more-ways-in-sheila-tran.vercel.app/classroom#pilot). Raise successes to 60, then change quiz difference to zero. | Data completeness and delayed performance constrain a release. A model can propose a next step, but the PM owns the tradeoff. |
| 4:40 | [Roadmap](https://more-ways-in-sheila-tran.vercel.app/plan). | Start with one Algebra unit. Test the value of motion separately from the value of a worked example. |

**Rehearsal tip.** Start with a fresh tab at the default two-miss setting. If a pop-up is blocked, submit on the teacher page. The lab supports tabs within one browser profile. Reloading starts a clean session. For a paper backup print the [case study](https://more-ways-in-sheila-tran.vercel.app/story). The teacher lab prints the student slip separately.

## Decisions worth defending

**Why show a full solution?** A learner may be stuck before they can formulate a question. Offer a worked example, then change the numbers. We caught an accidental shortcut when the last skate park problem accepted the film’s answer of seven. Park B now charges $33 plus $5 per visit. At seven visits A costs $66 and B costs $68. At eight A costs $74 and B costs $73. The learner must cross between whole visits. [Math tests](../test/engine.test.js)

**What did AI actually do?** Claude and ChatGPT/Codex assisted with implementation, content, testing and review. Kokoro narrates pre-rendered films. The teacher tool compares wording against a small authored corpus with TF-IDF. It catches some similar phrases and declines some ambiguous ones. A language match never changes a score. [Source](../src/reasoning.js) · [Challenge cases](../test/reasoning.test.js)

**What did you contribute?** Describe the teaching context, scope decisions, content you personally reviewed and the features you asked to change. Distinguish your decisions from AI-generated implementation. Only describe classroom observations and validation you actually conducted.

**Why no accounts?** The prototype exercises the teaching decision without collecting a roster. Separate-device delivery would need authenticated roles, a durable session service, privacy review and district integration. Browser tabs provide a low-cost rehearsal. [Session code](../src/classroom.js)

**How would you measure impact?** Assign by classroom, compare the first eligible question and give both groups the fresh item. Track recovery within two valid tries, missing outcomes, delayed quiz results, lesson time and adoption. The example computes 58/90 − 50/100, about +14.4 points. With ten unknowns, the possible difference is +8 to +18 points. These are simulated missing-data bounds. Sampling uncertainty and classroom clustering require separate analysis. [Measurement](TELEMETRY.md)

## What is safe to claim

- Built and shipped an independent interactive math prototype covering three levels, six narrated films, a teacher decision lab and automated browser checks.
- Demonstrated an AI-assisted workflow with explicit human decision points and regression tests for known failure cases.
- Proposed a pilot and simulated sensitivity to missing results. No measured learning lift, student adoption, validation of model accuracy or formal Amplify integration.

## Useful links for a follow-up

[Media work](https://github.com/sheilatran09/amplify/pull/8) · [Teacher lab](https://github.com/sheilatran09/amplify/pull/9) · [Case study and lesson corrections](https://github.com/sheilatran09/amplify/pull/10) · [Automated checks](https://github.com/sheilatran09/amplify/actions)
