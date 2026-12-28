"""Listen check: transcribe each finished film with speech recognition and print it beside the script.
usage: listen.py <whisper model dir>"""
import json, subprocess, sys, numpy as np, sherpa_onnx
m = sys.argv[1]; r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{m}/base.en-encoder.int8.onnx', decoder=f'{m}/base.en-decoder.int8.onnx', tokens=f'{m}/base.en-tokens.txt')
for key, film in json.load(open('timing.json')).items():
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'../public/video/{key}.mp4', '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, 'float32')
    for line in film['lines']:
        s = r.create_stream(); s.accept_waveform(16000, a[int((line['start']-.1)*16000):int((line['end']+.25)*16000)]); r.decode_stream(s)
        print(f"{key}\n  script: {line['text']}\n  heard:  {s.result.text.strip()}")
