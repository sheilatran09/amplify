# More Ways In

**What should a teacher do when two students give the same wrong answer for different reasons?**

An independent math product prototype by **Sheila Tran**, high school math teacher. Designed for a 6–12 core math discussion, with an early addition lesson to test how the approach changes for emerging readers. No affiliation with or endorsement by Amplify.

[Interactive case study](https://more-ways-in-sheila-tran.vercel.app/story) · [Student lesson](https://more-ways-in-sheila-tran.vercel.app/#try) · [Teacher lab](https://more-ways-in-sheila-tran.vercel.app/classroom) · [Product plan](https://more-ways-in-sheila-tran.vercel.app/plan) · [Interview walkthrough](docs/INTERVIEW.md)

[![Two student calculations balance at four visits](docs/screens/desktop.jpg)](https://more-ways-in-sheila-tran.vercel.app/)

Move the visit slider from four to five. The left side becomes $75 and the right becomes $70. The display compares student calculations. The [teacher lab](https://more-ways-in-sheila-tran.vercel.app/classroom) overlays the actual price.

[Mobile preview](docs/screens/mobile.jpg) · [Physics sandbox](https://more-ways-in-sheila-tran.vercel.app/how#sandbox) · [Change a prioritization assumption](https://more-ways-in-sheila-tran.vercel.app/plan#priorities)

## Try the product in 90 seconds

1. **Surface the ambiguity.** In the [first question](https://more-ways-in-sheila-tran.vercel.app/#try), enter `60`. Choose `4 × $15`, then `$20 + 4 × $10`. The first path lets you rebuild the receipt. The second asks which gym supplied the rate. Students can choose another approach or retry immediately.
2. **Challenge a suggestion.** Open [the case study](https://more-ways-in-sheila-tran.vercel.app/story#investigate). Switch to Sam. Under “Test the suggestion,” add the final step. The language matcher backs off when it detects two operations.
3. **Make a decision.** In the [simulated pilot](https://more-ways-in-sheila-tran.vercel.app/classroom#pilot), the observed gain of 14.4 percentage points could fall to 8 if every missing response failed. Move film successes from 58 to 60. Explain why the recommendation changes.

## What ships

| Experience | What to try | Implementation |
| --- | --- | --- |
| [Ages 5–7](https://more-ways-in-sheila-tran.vercel.app/course?topic=primary#watch) | Count with Pip, then fill a ten-frame | [SVG manipulatives](src/primary.js) |
| [Algebra 1](https://more-ways-in-sheila-tran.vercel.app/#cinema) | Pause a 24-second film before the joining fee appears. Compare costs with the 3D balance | [Blender scene](studio/BLENDER.md), [Three.js](src/scale3d.js) |
| [Calculus](https://more-ways-in-sheila-tran.vercel.app/course?topic=calculus#watch) | Recover a speed reading and move a secant toward the tangent | [Graph and slope](src/calculus.js) |
| [Teacher lab](https://more-ways-in-sheila-tran.vercel.app/classroom#tickets) | Submit a total and an expression in a second tab, then print a next-day slip | [Session logic](src/classroom.js), [scoring](src/evidence.js) |

## How the work fits together

- [Requirements](docs/REQUIREMENTS.md), [decisions](docs/DECISIONS.md) and [architecture](docs/ARCHITECTURE.md) connect learning goals to code.
- [AI process](docs/AI_PROCESS.md) explains authoring and the limits of local language matching. [Film studio](studio/README.md) covers all six narrated films.
- [Measurement](docs/TELEMETRY.md) separates practice counters from proposed research. [Release checks](docs/RELEASE.md) identify remaining human review.
- [Development handoff](CLAUDE_HANDOFF.md) and [GitHub Actions](https://github.com/sheilatran09/amplify/actions) provide maintenance and verification details.

## Run locally

Use Node 22 and npm. Pre-rendered films ship with the repository.

```sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Visit [the local case study](http://127.0.0.1:4173/story.html). For development use `npm run dev`. With the preview running and Google Chrome installed, use a second terminal for the browser checks.

```sh
npm install --no-save --package-lock=false playwright-core@1.56.1
node studio/playback.mjs
```

## Evidence boundary

The examples and pilot counts are fictional. The prototype has no accounts or application database. Exit tickets use same-origin tabs in a single browser profile. Lesson attempts and teacher suggestions stay local. The teacher tool proposes questions from authored phrases. It cannot grade explanations. Classroom impact, accessibility and Spanish draft captions require human review.
