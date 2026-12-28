"""Turn scripts.json into narration (one WAV per film), exact timings and WebVTT captions."""
import json, sys, textwrap, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
model, voices, out = sys.argv[1:4]; only = sys.argv[4:]
k = Kokoro(model, voices); films = json.load(open('scripts.json')); SR = 24000
stamp = lambda t: f"{int(t//3600):02}:{int(t%3600//60):02}:{t%60:06.3f}"
NAMES = dict(know='What you need to know', method='The method', work='Work it out', check='Check it')
timing = json.load(open('timing.json')) if only else {}
for key, film in films.items():
    if only and key not in only: continue
    parts, t, rows, prev = [np.zeros(int(.7*SR))], .7, [], None
    for chapter, caption, spoken in film['lines']:
        if prev and chapter != prev: parts.append(np.zeros(int(.55*SR))); t += .55
        a, sr = k.create(spoken or caption, voice='af_heart', speed=.94, lang='en-us'); assert sr == SR
        loud = np.where(np.abs(a) > .01)[0]; a = a[max(0, loud[0]-600):loud[-1]+1800]
        rows.append(dict(chapter=chapter, text=caption, start=round(t, 3), end=round(t+len(a)/SR, 3)))
        parts += [a, np.zeros(int(.5*SR))]; t += len(a)/SR + .5; prev = chapter
    parts.append(np.zeros(int(1.2*SR))); t += 1.2
    sf.write(f'{out}/{key}.wav', np.concatenate(parts).astype('float32'), SR)
    chapters = []
    for r in rows:
        if not chapters or chapters[-1]['id'] != r['chapter']: chapters.append(dict(id=r['chapter'], name=NAMES[r['chapter']], start=round(max(0, r['start']-.3), 2)))
    timing[key] = dict(title=film['title'], length=round(t, 3), chapters=chapters, lines=rows)
    vtt = ['WEBVTT', '']
    for i, r in enumerate(rows):
        end = rows[i+1]['start']-.05 if i+1 < len(rows) else r['end']+.6
        vtt += [f"{stamp(r['start'])} --> {stamp(end)}", *textwrap.wrap(r['text'], 46), '']
    open(f'../public/video/{key}.vtt', 'w').write('\n'.join(vtt))
    print(key, round(t, 1), flush=True)
json.dump(timing, open('timing.json', 'w'), indent=1)
