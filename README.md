# More Ways In

**What should a teacher do when two students give the same wrong answer for different reasons?**

An independent math product prototype by **Sheila Tran**, high school math teacher. The proposed pilot is one Algebra 1 unit. Calculus and early addition lessons are experiments that test whether the format stretches. No affiliation with or endorsement by Amplify.

[Interactive case study](https://more-ways-in-sheila-tran.vercel.app/story) · [Student lesson](https://more-ways-in-sheila-tran.vercel.app/#try) · [Teacher lab](https://more-ways-in-sheila-tran.vercel.app/classroom) · [Product plan](https://more-ways-in-sheila-tran.vercel.app/plan)

[![Illustrated climbing club group chat asking whether $60 covers four visits](public/video/membership.jpg)](https://more-ways-in-sheila-tran.vercel.app/story#cinema)

## Start with the interactive balance

[![Compare two ways of arriving at $60](docs/screens/desktop.jpg)](https://more-ways-in-sheila-tran.vercel.app/)

Ask what happens after one more visit. Move the slider from four to five. Leo’s rule produces $75 and Sam’s produces $70. The balance represents their calculations. **Check Gym A at 4** returns to the original four visits and reveals the real price of $80.

[Mobile layout](docs/screens/mobile.jpg) · [Drop the physics blocks](https://more-ways-in-sheila-tran.vercel.app/how#sandbox) · [Change the film confidence estimate](https://more-ways-in-sheila-tran.vercel.app/plan#priorities)

## Try the product in 90 seconds

1. **Surface the ambiguity.** In the [first question](https://more-ways-in-sheila-tran.vercel.app/#try), enter `60`. The scale weighs your $60 against what Gym A charges. Choose `4 × $15`, then `$20 + 4 × $10`, and the blocks change to match. Enter `60` again for the film, then solve a version with new numbers.
2. **Challenge a suggestion.** Open [the case study](https://more-ways-in-sheila-tran.vercel.app/story#investigate). Switch to Sam. Under “Let the teacher overrule the software,” add the final step. The word matcher backs off when it finds two operations.
3. **Make a decision.** In the [simulated pilot](https://more-ways-in-sheila-tran.vercel.app/classroom#pilot), the made-up gain of 14.4 points could fall to 8 if every missing student got it wrong. Move the film group from 58 to 60 and see why the decision changes.

## What ships

| Experience | What to try | Implementation |
| --- | --- | --- |
| [Ages 5–7](https://more-ways-in-sheila-tran.vercel.app/course?topic=primary#watch) | Count with Pip, then fill a ten-frame | [SVG manipulatives](src/primary.js) |
| [Algebra 1](https://more-ways-in-sheila-tran.vercel.app/story#cinema) | Pause a 24-second film before the joining fee appears. Compare costs with the 3D balance | [Blender scene](studio/BLENDER.md), [Three.js](src/scale3d.js) |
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
