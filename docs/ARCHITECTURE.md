# Architecture

Vite builds three static pages. There is no server and no database.

| File | Job |
| --- | --- |
| `src/engine.js` | Questions, answers, mistake diagnosis, film choice and measures. No page code |
| `src/physics.js` | Beam and falling-block motion. No page code |
| `src/app.js` | The lesson page |
| `src/scale3d.js` | The 3D balance scale (three.js) |
| `src/hero3d.js` | Falling blocks at the top of the page (three.js and cannon-es) |
| `src/blocks.js` | Shared block, light and stage setup |
| `src/films.json` | Film titles, chapters and transcript, made by the studio |
| `studio/` | Script, narration, 3D animation and listen check |

## Choices that matter
- **The scale cannot lie.** Its angle is a damped spring pushed by the cost difference. Zero difference means level. A test proves it.
- **3D is optional.** Text loads first. Without WebGL, the lesson uses the table and graph.
- **3D sleeps off screen.** Each scene stops drawing when it is out of view or the tab is hidden.
- **Reduced motion is respected.** Scenes settle at once and nothing animates in.
- **The browser plays the films.** Volume, captions, speed, picture-in-picture and full screen come built in.
- **Teacher settings live in the link**, such as `?view=student&after=2`. Nothing is stored.
