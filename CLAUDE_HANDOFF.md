# More Ways In | Sheila Tran

## Resume here

Work from the current head of PR #7, branch `feature/interactive-case-study` in `sheilatran09/amplify`. Check for newer changes before editing. Preserve the original 3D Algebra 1 home, narrated films, responsive teacher controls, Product plan and How it was made. The earlier standalone review page was intentionally retired. The user wants a high-end math teaching product and an honest account of AI-assisted production for an Amplify grades 6–12 PM application. Three demonstrations show range. They do not constitute a full curriculum.

## Walkthrough

1. Start at /#lessons. Algebra 1 is the main demonstration. At /#try enter 60 on the initial Gym A problem. Move the membership pass, switch among cards, table and equation. Submit 60 again to see the existing film offer. Play it, then choose new numbers and enter 90. Check that replaying help cannot multiply recovery. At /#predict the correct predictions in order are A drops, Level, B drops.
2. At /course?topic=primary move two mint stars to make ten. Try 12 twice, play the 37-second film, then solve 9 + 5 = 14 in the independent question. The original answer is 13. Read-aloud depends on the device.
3. At /course?topic=calculus compare an average of 3 with an instantaneous velocity of 6. Slide h through zero and discuss why the quotient is undefined there. Watch the 42-second film. The new problem y = 2t² at 4 seconds gives 16 m/s.
4. Visit each teacher view. The attempt record is local and clears on restart/reload. The eight-learner grouping panel is explicitly simulated. No real classroom analytics or efficacy claims. Use the fictional examples in the local teacher classifier. Select the ambiguous example to see abstention. The teacher can override. The student link hides the teacher tools. It is a demo view, not an access-control boundary.
5. On /how try the storyboard scrubber, production labor calculator, three original films and answer-to-film trace. On /plan compare the separate motion and film pilots.

## Architecture and media

- Vite multi-page site. Run `npm ci`, `npm test`, `npm run build`, then `npm run preview`. Local Vite may need /course.html, /how.html and /plan.html where Vercel uses clean URLs.
- src/app.js, engine.js, lab.js, rebuild.js and scale3d.js drive Algebra 1. src/course.js shares the help threshold logic and hosts primary.js and calculus.js. Primary and calculus have draw(svg,step,progress), four scenes, an exploratory interaction, a numeric item and a new context.
- src/reasoning.js uses topic-specific TF-IDF nearest neighbors on 39 authored examples with abstention. It is a teaching sandbox, not a validated diagnostic model. It never controls scoring. src/coach.js handles teacher choices. src/studio.js reuses scene code.
- public/video/primary and calculus each include WebM, JPEG, timing JSON and English VTT. They are silent VP8 films with visible text. Read-aloud is a separate speechSynthesis mode. Original three MP4s and their English/draft Spanish tracks are unchanged. Do not describe device speech as prerecorded narration.
- To rerender install FFmpeg with libvpx and Playwright separately (npm install --no-save --package-lock=false playwright, npx playwright install chromium). Run `node studio/render-lessons.mjs primary calculus`. The renderer uses a Playwright route for local modules. Optional environment variables FFMPEG and PLAYWRIGHT_MODULE override executable/module paths. Validate caption timings, final frames, and check in all four outputs per lesson. For consistent narration adapt the existing Kokoro studio to scene.spoken, retime the drawings from the actual voice and review the result. The current films have no baked-in speech.
- Run `python3 studio/blender_lesson.py --check`. See studio/BLENDER.md. The optional workflow template is in studio/blender.yml. Install under .github/workflows only if wanted. Blender was unavailable in the development environment. The generator is source only, not a completed render. Generate the four proofs first. Verify camera, lights, labels, curves and balance math before a full render. Do not replace original accessible films.

## Verification and outstanding tasks

Local Chromium opened both new films, verified duration and chapter seeking, tried wrong answers and fresh problems, student mode, teacher abstention, Algebra 1 reconstruction and reset, storyboard, and 320/390/768/1280 layouts. The browser harness served source modules with Vite imports adapted and WebGL off. 18 non-legacy-media Node tests passed. Legacy MP4 metadata and captions were checked separately in an earlier session. Blender arithmetic and timing passed. No production deploy, no school pilot.

Next, review the actual Vercel preview and CI on the latest commit. Run the full suite with all original media, WebGL enabled, browser audio, keyboard, touch, screen readers, and iOS Safari. Verify /course?topic=primary and calculus deep links, playback, read-aloud availability, clean URLs and no console errors. Review the draft Spanish tracks with a fluent math teacher. Then render and review the Blender study. The next high-value product test is whether students can transfer the concept after a delay without the model. Have Sheila verify the first-person narrative and all professional claims before submitting. Do not publish, merge, collect student records or claim outcomes without authorization.
