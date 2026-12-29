# Architecture

Vite builds six entry points. The application has no backend or database. Vercel hosts the static build and serves clean URLs.

| URL | Responsibility |
| --- | --- |
| / | Algebra, film selection and session counters |
| /course | Addition and calculus, selected by topic |
| /classroom | Teacher rehearsal, first-response board, printable slip and simulated pilot |
| /story | Interactive walkthrough using the same lesson rules and language model |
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
| `src/hero3d.js` | On-demand physics sandbox on /how (Three.js and cannon-es) |
| `src/exhibit.js` and `src/instrument.js` | Student comparison, SVG fallback and spring-driven Three.js mechanism |
| `src/graphics.js` | Proportional cost strips, individual outcome marks and short feedback animations |
| `src/blocks.js` | Shared block, light and stage setup |
| `src/films.json` | Film titles, chapters and transcript, made by the studio |
| `studio/` | Script, narration, 3D animation and listen check |

## Where the motion comes from

The opening balance uses the two fictional strategies in `src/evidence.js`. At four visits Leo has four $15 blocks. Sam has one $20 fee and four $10 blocks. Each block’s height encodes its value. The beam tilts toward the higher cost. Drag the slider back to zero to isolate the starting fee. Totals and formulas update from the same input on devices with and without WebGL.

The Three.js version uses an orthographic camera, environmental reflections, rim lights and beveled geometry. It redraws while settling, resizing or responding to the pointer. The SVG version stays available if the GPU context is lost. The independent physics sandbox uses rigid-body collisions. Lesson scoring never depends on a physics simulation.

## Choices that matter
- **The scale cannot lie.** Its angle is a damped spring pushed by the cost difference. Zero difference means level. A test proves it.
- **3D is optional.** Text loads first. Without WebGL, the lesson uses the table and graph.
- **3D sleeps off screen.** Each scene stops drawing when it is out of view or the tab is hidden.
- **Reduced motion is respected.** Scenes settle at once and nothing animates in.
- **The browser plays the films.** Volume, captions, speed, picture-in-picture and full screen come built in.
- **Teacher settings live in the link**, such as `?view=student&after=2`. Nothing is stored.
