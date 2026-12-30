"""Draw the lesson films. 3D boxes are projected by hand and painted with cairo, so a film renders on a plain CPU.
usage: render.py <film> <audio dir> <out dir> [time ...]   (times = save stills instead of the film)"""
import json, math, subprocess, sys
import cairocffi as cairo, numpy as np, soundfile as sf

W, H, FPS, U = 1280, 720, 30, .0176
key, AUD, OUT = sys.argv[1:4]; stills = [float(x) for x in sys.argv[4:]]
FILM = json.load(open('timing.json'))[key]; L = FILM['lines']; T = lambda i, d=0.: L[i]['start'] + d
hexc = lambda h: tuple(int(h[i:i+2], 16)/255 for i in (1, 3, 5))
SUN, BLUE, CORAL, MINT, INK, WHITE, SOFT = map(hexc, ('#ffd338', '#4b6bff', '#ff6b57', '#5fe0b5', '#12132b', '#ffffff', '#aeb4e0'))
ease = lambda x: (lambda x: x*x*(3-2*x))(max(0, min(1, x)))
mix = lambda a, b, k: a + (b-a)*k

# ---- what sits on the scale over time: (time, side A blocks, side B blocks); block = (id, label, dollars, colour)
J = lambda s, v: (s+'join', f'${v} join', v, SUN)
V = lambda s, v, n: [(f'{s}v{i}', f'${v}', v, BLUE) for i in range(1, n+1)]
def states():
    if key == 'start':
        a = [J('a', 20)]
        s = [(0, [], None), (T(1, .5), a, None)] + [(T(2, .6+.75*i), a+V('a', 15, i+1), None) for i in range(3)]
        return s + [(T(5, .7), a+V('a', 15, 4), None)]
    if key == 'tie':
        a, b = [J('a', 20)], [J('b', 50)]
        s = [(0, [], []), (T(0, .6), a, []), (T(0, 2.1), a, b)]
        s += [(T(3, .5+1.0*i), a+V('a', 15, i+1), b+V('b', 10, i+1)) for i in range(4)]
        n = lambda i, t, v: (i, t, v, BLUE)
        s += [(T(5, .3), a+[n('axn', '15n', 90)], b+[n('bxn', '10n', 60)]),
              (T(6, .7), a+[n('axn', '5n', 30)], b),
              (T(7, .7), [n('axn', '5n', 30)], [('bjoin', '30', 30, SUN)]),
              (T(8, .1), [n('axn', '5n', 60)], [('bjoin', '30', 60, SUN)]),
              (T(8, 1.3), [(f'n{i}', 'n', 12, BLUE) for i in range(5)], [(f's{i}', '6', 12, SUN) for i in range(5)]),
              (T(9, .2), a+[n('axn', '15 × 6', 90)], b+[n('bxn', '10 × 6', 60)])]
        return s
    a, b = [J('a', 20)], [J('b', 50)]
    return [(0, a+V('a', 15, 6), b+V('b', 10, 6)), (T(4, .7), a+V('a', 15, 7), b+V('b', 10, 6)), (T(4, 1.3), a+V('a', 15, 7), b+V('b', 10, 7))]

# ---- the board: (time, chapter page, y, size, colour, text, weight)
def board():
    if key == 'start': return [
        (T(0, .3), 'know', 150, 40, WHITE, 'Gym A', 800), (T(1, .4), 'know', 226, 32, SUN, 'Join fee: $20, once', 600), (T(2, .4), 'know', 280, 32, BLUE, 'Visit: $15, every time', 600),
        (T(3, .3), 'know', 366, 30, SUN, 'starting value = 20', 600), (T(3, 2.6), 'know', 416, 30, BLUE, 'rate = 15', 600),
        (T(4, 1.2), 'method', 190, 32, SOFT, 'cost =', 600), (T(4, 1.9), 'method', 256, 42, SUN, 'start', 800), (T(4, 2.9), 'method', 320, 42, BLUE, '+ rate × visits', 800),
        (T(5, .3), 'work', 150, 30, SOFT, 'cost = 20 + 15 × visits', 600), (T(5, 1.0), 'work', 214, 34, WHITE, 'visits = 4', 600), (T(6, .9), 'work', 284, 40, BLUE, '15 × 4 = 60', 800),
        (T(8, .4), 'work', 354, 40, SUN, '20 + 60 = 80', 800), (T(8, 2.3), 'work', 446, 62, MINT, '$80', 800),
        (T(9, .2), 'check', 150, 32, WHITE, 'Count up', 800), *[(T(9, 1.35+.65*i), 'check', 206, 34, MINT, ('    '*0)+str(v), 800, i*88) for i, v in enumerate((20, 35, 50, 65, 80))],
        (T(10, .3), 'check', 306, 30, CORAL, '60: check fee and price', 600), (T(10, 5.8), 'check', 356, 30, CORAL, '140: joined 4 times', 600), (T(11), 'check', 452, 40, SUN, 'Your turn', 800)]
    if key == 'tie': return [
        (T(0, .5), 'know', 160, 34, SUN, 'A: $20 join, $15 a visit', 600), (T(0, 2), 'know', 212, 34, SUN, 'B: $50 join, $10 a visit', 600), (T(2, .5), 'know', 306, 34, WHITE, 'Start: B costs $30 more', 600), (T(3, .8), 'know', 362, 34, BLUE, 'Each visit: gap shrinks $5', 600),
        (T(4, .3), 'method', 190, 32, WHITE, '1. Write each cost', 600), (T(4, 2.2), 'method', 252, 32, WHITE, '2. Set them equal', 600), (T(4, 3.0), 'method', 344, 44, MINT, 'cost A = cost B', 800),
        (T(5, .6), 'work', 158, 36, WHITE, '20 + 15n = 50 + 10n', 800), (T(6, .5), 'work', 212, 25, CORAL, 'subtract 10n from both sides', 400), (T(6, 2.2), 'work', 262, 36, WHITE, '20 + 5n = 50', 800),
        (T(7, .4), 'work', 314, 25, CORAL, 'subtract 20 from both sides', 400), (T(7, 2.0), 'work', 364, 36, WHITE, '5n = 30', 800), (T(8, .3), 'work', 416, 25, CORAL, 'divide both sides by 5', 400), (T(8, 1.9), 'work', 482, 52, MINT, 'n = 6', 800), (T(8, .4), 'work', 488, 20, SOFT, 'zoomed in to show the parts', 400, 196),
        (T(9, .6), 'check', 170, 34, WHITE, 'A: 20 + 15 × 6 = 110', 600), (T(10, .6), 'check', 236, 34, WHITE, 'B: 50 + 10 × 6 = 110', 600), (T(10, 4), 'check', 330, 44, MINT, 'Level: same cost', 800), (T(11, 2.4), 'check', 440, 40, SUN, 'Your turn', 800)]
    return [
        (T(0, .5), 'know', 180, 34, WHITE, '6 visits is the tie', 600), (T(1, .5), 'know', 280, 46, CORAL, 'same cost', 800), (T(1, 1.4), 'know', 344, 46, CORAL, 'is not less', 800),
        (T(2, 2.5), 'method', 200, 34, WHITE, '1. Find the tie', 600), (T(2, 3.8), 'method', 268, 34, WHITE, '2. Check the next', 600), (T(2, 4.2), 'method', 314, 34, WHITE, '    whole visit', 600),
        (T(3, .4), 'work', 160, 32, SOFT, '6 visits', 600), (T(3, 1.2), 'work', 210, 36, WHITE, '$110 and $110', 800), (T(4, .8), 'work', 290, 32, SOFT, '7 visits', 600),
        (T(5, 1.2), 'work', 340, 34, WHITE, 'A: 110 + 15 = 125', 600), (T(6, 1.2), 'work', 390, 34, WHITE, 'B: 110 + 10 = 120', 600), (T(7, .5), 'work', 476, 42, MINT, 'B is less at 7', 800),
        (T(8, .4), 'check', 154, 30, WHITE, '7 is the first time', 600), (T(9, 1.0), 'check', 240, 35, WHITE, '50 + 10n < 20 + 15n', 800), (T(9, 5.0), 'check', 304, 35, WHITE, 'n > 6', 800), (T(10, 1.6), 'check', 384, 48, MINT, 'n = 7', 800), (T(10, 3.2), 'check', 470, 40, SUN, 'Your turn', 800)]

ST, BD = states(), board(); TWO = key != 'start'; N = int(FILM['length']*FPS)

# ---- block tracks: when each block arrives, resizes and leaves
class Block: pass
def tracks(side):
    out, live = [], {}
    for t, *sides in ST:
        now = sides[side] or []; ids = [b[0] for b in now]
        for i in list(live):
            if i not in ids: live[i].end = t; del live[i]
        for order, (i, label, v, col) in enumerate(now):
            if i not in live:
                b = Block(); b.id, b.start, b.end, b.keys, b.side, b.col = i, t, 1e9, [], side, col; live[i] = b; out.append(b)
            live[i].keys.append((t, order, v, label))
    return out
TR = [tracks(0), tracks(1) if TWO else []]
drops = sorted(b.start for s in TR for b in s if b.start > .1)

def at(b, t):
    prev = cur = b.keys[0]
    for k in b.keys:
        if k[0] <= t: prev, cur = cur, k
    k = ease((t-cur[0])/.5) if cur is not prev else 1
    return cur[1], mix(prev[2], cur[2], k), cur[3]
def total(side, t): return sum([k for k in b.keys if k[0] <= t][-1][2] for b in TR[side] if b.start+.35 <= t < b.end)

# beam angle: a damped spring pushed by the weight difference
ang = np.zeros(N+2); vel = a0 = 0.
for f in range(N+2):
    for _ in range(4):
        d = total(0, f/FPS)-total(1, f/FPS) if TWO else 0
        vel += ((.2*math.tanh(d/14)-a0)*46-vel*5.2)/(FPS*4); a0 += vel/(FPS*4)
    ang[f] = a0

# ---- 3D
class Cam: yaw = pitch = 0.; cx, cy, D, F = 352, 520, 13., 1330.
def P(x, y, z):
    c, s = math.cos(Cam.yaw), math.sin(Cam.yaw); X, Z = x*c-z*s, x*s+z*c
    c, s = math.cos(Cam.pitch), math.sin(Cam.pitch); Y, Z = y*c-Z*s, y*s+Z*c
    k = Cam.F/(Cam.D-Z); return Cam.cx+X*k, Cam.cy-Y*k
def poly(c, pts, col, a=1.):
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path(); c.set_source_rgba(*col, a); c.fill()
def shade(col, k): return tuple(min(1, v*k) if k <= 1 else v+(1-v)*(k-1) for v in col)
def box(c, x, y, z, w, h, d, col, label=None, a=1., rot=0., tcol=INK, glow=0.):
    cr, sr = math.cos(rot), math.sin(rot)
    q = lambda i, j, k: P(x+i*w/2*cr-j*h/2*sr, y+i*w/2*sr+j*h/2*cr, z+k*d/2)
    faces = [((-1, -1, -1), (-1, -1, 1), (-1, 1, 1), (-1, 1, -1), .66), ((1, -1, 1), (1, -1, -1), (1, 1, -1), (1, 1, 1), .66), ((-1, 1, 1), (1, 1, 1), (1, 1, -1), (-1, 1, -1), 1.28), ((-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1), 1.0)]
    for *v, k in faces:
        p = [q(*u) for u in v]
        if sum(p[i][0]*p[(i+1) % 4][1]-p[(i+1) % 4][0]*p[i][1] for i in range(4)) < 0: poly(c, p, shade(col, k+glow), a)
    if label:
        o, r, t = q(0, 0, 1), q(1, 0, 1), q(0, 1, 1); hw = math.hypot(r[0]-o[0], r[1]-o[1]); hh = abs(t[1]-o[1])
        size = min(28, hh*1.35)
        if size > 8:
            c.save(); c.transform(cairo.Matrix((r[0]-o[0])/hw, (r[1]-o[1])/hw, 0, 1, *o)); font(c, 800, size); e = c.text_extents(label)
            c.move_to(-e[2]/2-e[0], size*.35); c.set_source_rgba(*tcol, a); c.show_text(label); c.restore()
def font(c, w, s): c.select_font_face(f'Lexend{w}'); c.set_font_size(s)
def coach(c, x, y, z, t, hop):
    px, py = P(x, y+.62+hop, z); r = 58
    gx, gy = P(x, y, z); c.new_path(); c.save(); c.translate(gx, gy+4); c.scale(1, .24); c.arc(0, 0, 54-18*hop, 0, 7); c.set_source_rgba(0, 0, 0, .32); c.fill(); c.restore()
    g = cairo.RadialGradient(px-20, py-24, 6, px, py, r*1.1); g.add_color_stop_rgb(0, 1, .62, .54); g.add_color_stop_rgb(.55, *CORAL); g.add_color_stop_rgb(1, .72, .2, .2)
    c.new_path(); c.arc(px, py, r, 0, 7); c.set_source(g); c.fill_preserve(); c.save(); c.clip(); c.rectangle(px-r, py-36, 2*r, 15); c.set_source_rgb(1, 1, 1); c.fill(); c.restore()
    blink = .12 if t % 3.7 < .12 else 1
    for s in (-1, 1): c.save(); c.translate(px+9+s*16, py-3); c.scale(1, blink); c.new_path(); c.arc(0, 0, 6.5, 0, 7); c.set_source_rgb(*INK); c.fill(); c.restore()
    c.new_path(); c.arc(px+9, py+12, 13, .25, math.pi-.25); c.set_line_width(4.5); c.set_line_cap(1); c.set_source_rgb(*INK); c.stroke()

def drop(dt):
    if dt < .38: return 3.*(1-(dt/.38)**2)
    dt -= .38; return .34*abs(math.sin(dt*math.pi/.26))*math.exp(-dt*7) if dt < .8 else 0.

BG = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(BG)
g = cairo.LinearGradient(0, 0, W, H); g.add_color_stop_rgb(0, .12, .13, .32); g.add_color_stop_rgb(1, .05, .055, .15); c.set_source(g); c.paint()
g = cairo.RadialGradient(360, 330, 20, 360, 330, 460); g.add_color_stop_rgba(0, .36, .43, 1, .42); g.add_color_stop_rgba(1, .36, .43, 1, 0); c.set_source(g); c.paint()
CH = FILM['chapters']; rng = np.random.default_rng(4); DUST = rng.random((34, 3))

def stack(c, side, t, x, y0):
    y = y0; items = sorted((b for b in TR[side] if b.start <= t < b.end+.45), key=lambda b: at(b, min(t, b.end-1e-3))[0])
    count = None
    if key == 'start' and T(9, 1.35) <= t < T(10): count = int((t-T(9, 1.35))/.65)
    for b in items:
        o, v, label = at(b, min(t, b.end-1e-3)); h = v*U; out = max(0, t-b.end)/.45
        dy = drop(t-b.start) if b.start > .1 else 0
        lit = .22 if (count is not None and o <= count) or (key == 'start' and T(6) <= t < T(7) and o) else 0
        box(c, x+(3.2*out*out*(-1 if side == 0 else 1)), y+h/2+dy+out, 0, 1.62, max(.02, h-.03), 1.25, b.col, label, 1-out, tcol=INK if b.col == SUN else WHITE, glow=lit)
        if not out: y += h*ease((t-b.start)/.3 if b.start > .1 else 1)
    return y

def draw(c, t):
    c.set_source_surface(BG); c.paint(); Cam.yaw = .035*math.sin(t*.35) if TWO else .3+.1*math.sin(t*.23); Cam.pitch = .2+.03*math.sin(t*.17)
    for i in range(-7, 8):
        for a, b in (((i, 0, -6), (i, 0, 6)), ((-7, 0, i*.86), (7, 0, i*.86))):
            c.move_to(*P(*a)); c.line_to(*P(*b))
    c.set_line_width(1); c.set_source_rgba(.6, .67, 1, .1); c.stroke()
    for u, v, s in DUST: c.new_path(); c.arc((u*W+t*9*s) % W, (v*H-t*13*(s+.3)) % H, 1+2*s, 0, 7); c.set_source_rgba(1, 1, 1, .05+.12*s); c.fill()
    if TWO:
        a = ang[min(N, int(t*FPS))]; beam = .95; R = 1.75
        box(c, 0, .09, 0, 1.9, .18, 1.5, hexc('#3a3f7a')); box(c, 0, .55, 0, .26, .8, .26, hexc('#59609f')); box(c, 0, beam, 0, 2*R+.3, .15, .3, WHITE, rot=a)
        tops = []
        for s, name in ((0, 'Gym A'), (1, 'Gym B')):
            x = (-R if s == 0 else R)*math.cos(a); y = beam+(-R if s == 0 else R)*math.sin(a)
            box(c, x, y+.17, 0, .16, .22, .16, hexc('#8b92cf')); box(c, x, y+.32, 0, 1.95, .1, 1.5, hexc('#cfd5ff'))
            top = stack(c, s, t, x, y+.38); tops.append((s, x, top))
            px, py = P(x, y+.02, .8); font(c, 600, 21); e = c.text_extents(name); c.move_to(px-e[2]/2, py+26); c.set_source_rgb(*WHITE); c.show_text(name)
        if key == 'cheaper' or t > T(9, 2):
            for s, x, top in tops:
                px, py = P(x, top+.12, 0); v = f'${round(total(s, t))}'; font(c, 800, 32); e = c.text_extents(v); c.move_to(px-e[2]/2, py-10); c.set_source_rgb(*MINT); c.show_text(v)
    else:
        box(c, .85, .1, 0, 2.1, .2, 1.6, hexc('#cfd5ff')); top = stack(c, 0, t, .85, .2)
        hop = max((math.sin(min(1, max(0, (t-d+.32)/.55))*math.pi) for d in drops), default=0)*.62; coach(c, -1.55, 0, .3, t, hop)
        if T(3) <= t < T(4):
            for d, y, txt, col in ((0, .2+10*U, 'once', SUN), (2.4, .2+42*U, 'repeats', BLUE)):
                a = ease((t-T(3, d))/.4); px, py = P(1.78, y, .6); font(c, 800, 26); c.move_to(px+30, py+8); c.set_source_rgba(*shade(col, 1.25), a); c.show_text(txt)
        if T(9, 1.35) <= t < T(10):
            v = (20, 35, 50, 65, 80)[min(4, int((t-T(9, 1.35))/.65))]; px, py = P(.85, .2+80*U, 0); font(c, 800, 34); e = c.text_extents(f'${v}'); c.move_to(px-e[2]/2, py-26); c.set_source_rgb(*MINT); c.show_text(f'${v}')
    # board
    x0, y0, w, h, r = 706, 92, 534, 452, 24
    c.new_sub_path(); [c.arc(px, py, r, s, s+math.pi/2) for px, py, s in ((x0+w-r, y0+r, -math.pi/2), (x0+w-r, y0+h-r, 0), (x0+r, y0+h-r, math.pi/2), (x0+r, y0+r, math.pi))]; c.close_path()
    c.set_source_rgba(.07, .075, .19, .8); c.fill_preserve(); c.set_source_rgba(.6, .67, 1, .28); c.set_line_width(1.5); c.stroke()
    ci = max(i for i, k in enumerate(CH) if k['start'] <= t or i == 0); page = CH[ci]['id']; nxt = CH[ci+1]['start'] if ci+1 < len(CH) else 1e9
    for t0, pg, y, size, col, txt, wt, *dx in BD:
        if pg != page or t < t0: continue
        k = ease((t-t0)/.38); font(c, wt, size); c.move_to(x0+38+(dx[0] if dx else 0)+26*(1-k), y+22); c.set_source_rgba(*(shade(col, 1.3) if col == BLUE else col), k*ease((nxt-t)/.3)); c.show_text(txt)
    # chapters
    x = 40
    for i, k in enumerate(CH):
        on = i == ci; font(c, 600, 19); e = c.text_extents(k['name']); c.move_to(x, 52); c.set_source_rgba(*(WHITE if on else SOFT), 1 if on else .55); c.show_text(k['name'])
        end = CH[i+1]['start'] if i+1 < len(CH) else FILM['length']; done = max(0, min(1, (t-k['start'])/(end-k['start'])))
        c.rectangle(x, 64, e[2], 4); c.set_source_rgba(*SOFT, .25); c.fill(); c.rectangle(x, 64, e[2]*done, 4); c.set_source_rgb(*SUN); c.fill(); x += e[2]+34
    fade = min(ease(t/.5), ease((FILM['length']-t)/.6)); 
    if fade < 1: c.set_source_rgba(*INK, 1-fade); c.paint()

S = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); C = cairo.Context(S)
if stills:
    for t in stills: draw(C, t); S.write_to_png(f'{OUT}/{key}_{t:05.1f}.png')
    sys.exit()

# ---- sound: narration, a pop for each block, and a quiet pad underneath
SR = 24000; voice, _ = sf.read(f'{AUD}/{key}.wav'); n = len(voice); tt = np.arange(n)/SR; pops = np.zeros(n)
for i, d in enumerate(drops):
    s = int((d+.36)*SR); m = min(int(.22*SR), n-s); x = np.arange(m)/SR; f0 = (392, 440, 494, 587, 659)[i % 5]
    pops[s:s+m] += .16*np.exp(-x*24)*(np.sin(2*np.pi*f0*x)+.4*np.sin(4*np.pi*f0*x))
pad = np.zeros(n)
for i, ch in enumerate(((130.8, 196, 329.6), (110, 164.8, 261.6), (87.3, 174.6, 220), (98, 196, 246.9))*6):
    s = i*6; env = np.clip((tt-s)/1.6, 0, 1)*np.clip((s+7.4-tt)/1.6, 0, 1)
    if s < n/SR: pad += env*sum(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*f*2.003*tt) for f in ch)
pad *= .011*np.clip((n/SR-tt)/2, 0, 1)
sf.write(f'{OUT}/{key}_mix.wav', np.clip(voice*1.05+pops+pad, -1, 1), SR)
tmp = f'{OUT}/{key}_tmp.mp4'
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr0', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f'{OUT}/{key}_mix.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', '-shortest', tmp], stdin=subprocess.PIPE)
for f in range(N): draw(C, f/FPS); ff.stdin.write(bytes(S.get_data()))
ff.stdin.close(); assert ff.wait() == 0
subprocess.run(['mv', tmp, f'{OUT}/{key}.mp4'], check=True); draw(C, float(L[3]['start'])+1.5); S.write_to_png(f'{OUT}/{key}_poster.png'); print(key, 'done')
