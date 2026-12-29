# Reproduce the six films

Playback requires only the checked-in assets in [public/video](../public/video). Rendering is optional. Use a separate build directory or remote runner with adequate space.

## Addition, calculus and the climbing short

From the repository root on a POSIX runner with Python 3.11, FFmpeg including ffprobe, Cairo development headers, pkg-config, espeak-ng and DejaVu Sans, install the packages below. Put `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the [model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) in the repository root. Keep the model files and scratch renders outside commits.

```sh
python -m pip install kokoro-onnx soundfile numpy pycairo
python studio/produce.py primary
python studio/produce.py calculus
mkdir -p cut/source
git show 14fca64:public/video/membership.mp4 > cut/source/membership.mp4
SOURCE=cut/source python studio/produce.py membership
```

Use a clone with the original commit available. Alternatively render the [Blender scene](BLENDER.md) and copy the original 16-second join.mp4 to cut/source/membership.mp4. The renderer rejects the finished 24-second film as input to prevent a duplicate opening.

Review the MP4, JPEG and VTT files in `cut/`, plus the primary and calculus timing JSON. Each timing array has four starts and the end. Check arithmetic and subtitle placement on small screens, listen to speech and effects, then copy only approved outputs to public/video. The legacy render-lessons.mjs command writes silent storyboard proofs under cut/proofs.

## Original Algebra interventions

Run the following workflow from the studio directory. Keep intermediate files separate. The renderer emits PNG poster frames that need conversion to JPEG for the site.



1. **Write** the film in `scripts.json`. Each line has a chapter, a caption, and a spoken version when numbers or names need help. "Gym eigh" makes the voice say the letter A.
2. **Narrate:** `python3 narrate.py <kokoro model> <voices> <audio folder> [film]` writes audio, `timing.json` and English captions.
3. **Look first:** `python3 render.py tie <audio> <out> 8 30 41` saves stills at those seconds.
4. **Render:** `python3 render.py tie <audio> <out>`. A one-minute film took under a minute on two processor cores.
5. **Spanish draft:** `python3 spanish.py` writes captions with the same timings.
6. **Listen:** `python3 listen.py <whisper model>` prints what speech recognition hears beside the script.

Python packages: `kokoro-onnx`, `sherpa-onnx`, `cairocffi`, `numpy`, `soundfile`. ffmpeg is also needed. The films use the Lexend typeface, installed as Lexend400, Lexend600 and Lexend800.
