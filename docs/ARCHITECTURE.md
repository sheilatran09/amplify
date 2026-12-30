# Architecture

Vite builds six entry points. The application has no backend or database. Vercel hosts the static build and serves clean URLs.

| URL | Responsibility |
| --- | --- |
| / | The Algebra 1 lesson, its teacher view and the 3D scale |
| /course | Addition and calculus, selected by topic |
| /classroom | Teacher rehearsal, first-response board, printable slip and simulated pilot |
| /story | Case study, with the 24-second film, using the same rules as the lesson |
| /how | Film studio, storyboard and production choices |
| /plan | Proposed scope, roadmap, experiment and prioritization |

## Three independent decisions

1. **Arithmetic.** The engine checks the numeric answer. For the first $60 it detects two matching calculations. The student can select a strategy in `src/rebuild.js`. That optional event changes the prompt without adding a scored attempt.
2. **Teacher prompts.** `src/reasoning.js` matches text within one subject using binary TF-IDF and cosine similarity. The minimum score, margin and wording guards can trigger a request for clarification. Suggestions never enter grading.
3. **Evidence.** `src/evidence.js` scores a selected expression and a total independently, keeps the first submission for each seat and computes hypothetical pilot bounds separately. `src/classroom.js` uses BroadcastChannel with a random channel per session. Same-origin tabs in one browser profile can communicate. This provides no roster authentication. Reload or reset clears the board.

## Core files

| File | Job |
| --- | --- |
| `src/engine.js` | Questions, answers, mistake diagnosis, film choice and measures. No page code |
| `src/physics.js` | Beam and falling-block motion. No page code |
| `src/app.js` | The lesson page |
| `src/scale3d.js` | The 3D balance scale (three.js) |
| `src/hero3d.js` | The two $60 towers at the top of the home page (three.js and cannon-es) |
| `src/blocks.js` | Shared block, light and stage setup |
| `src/films.json` | Film titles, chapters and transcript, made by the studio |
| `studio/` | Script, narration, 3D animation and listen check |

## Choices that matter
- **One shell.** `vite.config.js` writes the same head, menu and footer into all six pages.
- **Color has one meaning.** Yellow is a fee, blue is a visit, green is right, coral is wrong. The two gyms, and the two students, have their own colors and line styles.
- **The scale cannot lie.** Its angle is a damped spring pushed by the cost difference. Zero difference means level. A test checks it.
- **3D is optional.** Text loads first. Without WebGL, the lesson uses the table and graph.
- **3D sleeps off screen.** Each scene stops drawing when it is out of view or the tab is hidden.
- **Reduced motion is respected.** Scenes settle at once and nothing animates in.
- **The browser plays the films.** Volume, captions, speed, picture-in-picture and full screen come built in.
- **Teacher settings live in the link**, such as `?view=student&after=2`. Nothing is stored.

## Interactive visuals

- **Visit comparison.** `src/exhibit.js` uses the same cost rules as the teacher lab. `src/instrument.js` draws beveled 3D blocks with an orthographic camera and a damped beam. Each block’s height encodes its price. The keyboard slider also works with the SVG fallback. The separate Gym A view uses `src/hero3d.js` with the original four-visit example.
- **Physics sandbox.** `src/sandbox.js` loads on request on the making-of page. Cannon handles rigid-body collisions. The lesson’s answers never depend on physics. Reduced motion shows the settled result.
- **Case study.** `src/graphics.js` divides the same $60 strip into proportional charges as the selected learner changes. The optional star effect in the addition lesson runs after a successful attempt.
- **Product plan.** `src/page.js` reorders six estimates by reach × impact × confidence ÷ effort. Ranking is a discussion aid. Dependencies and accessibility commitments still constrain sequencing.
