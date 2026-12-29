# Blender film study

The published 24-second film in public/video/membership.mp4 opens with eight seconds of animated climbing club chat and continues with the 16-second Blender scene. Six chapters start every four seconds. The optional pause is at 14.4 seconds, shortly before the fee appears at 16 seconds. See the [studio guide](README.md) for final assembly, voice, JPEG poster and WebVTT captions. The Algebra 1 lesson offers an optional prediction pause before the reveal. The original narrated films remain available.

## Blender source storyboard

Add eight seconds to the times below when reviewing the published cut.

| Seconds | Camera and action | Teaching purpose |
| --- | --- | --- |
| 0–4 | Four blue cards drop, land and settle one at a time. | Identify each recurring $15 cost. |
| 4–8 | Pause over the four cards as the subtotal appears. | Validate the $60 calculation and invite a prediction. |
| 8–12 | The camera pulls back. One gold membership card drops into the empty slot and gets its own light. | Separate a one-time $20 fee from recurring charges. |
| 12–16 | The camera moves in slowly. The five cards stay visible with the full calculation. | Connect the objects to $20 + 4 × $15 = $80. |

## Produce the assets

With Blender 4.x, Python 3 and FFmpeg available, run from the repository root. Use a fresh output directory per render. The build uses CPU Cycles, four samples and Open Image Denoise, which took about 4 seconds a frame on two processor cores. Add `--font path/to/Lexend800.ttf` to match the site.

```sh
python3 studio/blender_lesson.py --check
blender -b --factory-startup --python-exit-code 1 -P studio/blender_lesson.py -- --out render --proof
```

Review the four PNG proofs before spending time on the animation. Open `render/join.blend` to edit the scene. It opens on the final teaching pose. Render all 384 frames and encode them with the following commands.

```sh
blender -b render/join.blend -o "//frames/####" -F PNG -a
ffmpeg -framerate 24 -start_number 1 -i render/frames/%04d.png -c:v libx264 -crf 17 -pix_fmt yuv420p -movflags +faststart render/join.mp4
```

If the manual workflow is installed on the default branch, open GitHub Actions and choose **Render membership film**. Run first with **full** off for the editable scene, proof images and WebVTT. After review, run with **full** on for the MP4. Runs consume GitHub Actions minutes. This workflow only uploads artifacts. It does not deploy anything or write to the repository.

## Approval before classroom use

- Check that all four fees are legible on a phone and each blue card appears exactly once.
- Check that the yellow card stays hidden through the prediction pause and is visible after the reveal.
- Confirm that the captions do not obscure the equation and that a text alternative is available.
- Compare the clip with a static worked example using an unaided new problem. A correct response of $102 for a $30 fee plus six $12 visits is one immediate check. Assess understanding separately on a later item.
- Retain the original narrated lesson and offer the approved clip as an optional visual explanation. Keep the two durations and captions distinct.
