# Film studio

One script file drives everything, so narration, animation, captions and chapters stay in step.

1. **Write** the film in `scripts.json`. Each line has a chapter, a caption, and a spoken version when numbers or names need help. "Gym eigh" makes the voice say the letter A.
2. **Narrate:** `python3 narrate.py <kokoro model> <voices> <audio folder> [film]` writes audio, `timing.json` and English captions.
3. **Look first:** `python3 render.py tie <audio> <out> 8 30 41` saves stills at those seconds.
4. **Render:** `python3 render.py tie <audio> <out>`. A one-minute film took under a minute on two processor cores.
5. **Spanish draft:** `python3 spanish.py` writes captions with the same timings.
6. **Listen:** `python3 listen.py <whisper model>` prints what speech recognition hears beside the script.

Python packages: `kokoro-onnx`, `sherpa-onnx`, `cairocffi`, `numpy`, `soundfile`. ffmpeg is also needed. The films use the Lexend typeface, installed as Lexend400, Lexend600 and Lexend800.
