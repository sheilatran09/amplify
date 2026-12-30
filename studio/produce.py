"""For membership set SOURCE to a folder with the original 16-second clip (14fca64).
Audio follows the studio's Kokoro and NumPy workflow. One clock drives all cues."""
import os, sys, math, random, json, re, subprocess as sp
from pathlib import Path
import numpy as np
import soundfile as sf
import cairo
from kokoro_onnx import Kokoro
from math import sin,cos,pi

root=Path('public/video')
source=Path(os.getenv('SOURCE',str(root)))
tmp=Path('cut');tmp.mkdir(exist_ok=True)
SR=24000; FPS=24
key=sys.argv[1]
if key=='membership':
    if not os.getenv('SOURCE'):
        sys.exit('Set SOURCE to the 16-second Blender source folder. See studio/README.md.')
    duration=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration',
        '-of','default=noprint_wrappers=1:nokey=1',str(source/'membership.mp4')]))
    if not 15.95 <= duration <= 16.05:
        sys.exit('Expected 16 seconds. The finished 24-second film already contains the intro.')
K=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
voice,speed={'primary':('af_heart',.86),'calculus':('am_michael',.98)}.get(key,('af_heart',.99))
def say(line):
    v,sr=K.create(line,voice=voice,speed=speed,lang='en-us')
    assert sr==SR
    nz=np.flatnonzero(abs(v)>.008)
    v=v[max(0,nz[0]-360):nz[-1]+800]
    assert len(v)>SR*.2
    return v.astype(float)*.76/max(.01,np.max(abs(v)))
def run(*a): sp.run(list(map(str,a)),check=True)
def stamp(t):
    m=round(t*1000)
    return f'00:{m//60000:02}:{m//1000%60:02}.{m%1000:03}'
def write_track(cues):
    (tmp/f'{key}.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(f'{stamp(a)} --> {stamp(b)}\n{l}' for a,b,l in cues)+'\n')
def cue(buf,t,f,d=.23,amp=.09,kind='pop'):
    j=int(t*SR); count=min(len(buf)-j,int(d*SR))
    if count<=0:return
    x=np.arange(count)/SR
    if kind=='rush':
        z=np.random.default_rng(j).normal(0,1,count)
        z=np.convolve(z,np.ones(14)/14,mode='same')*np.sin(pi*x/d)**2
    else:
        z=(np.sin(2*pi*(f*x+(f*.42/d*x*x if kind=='pop' else 0)))+.24*np.sin(2*pi*f*2.01*x))*np.exp(-x*5/d)*np.minimum(1,x*450)
    buf[j:j+count]+=z*amp
def mix(a):
    sf.write(tmp/'mix.wav',np.clip(a,-.98,.98),SR)
def encode(video,out,copy=False):
    run('ffmpeg','-loglevel','error','-y','-i',video,'-i',tmp/'mix.wav','-map','0:v:0','-map','1:a:0','-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:v','copy' if copy else 'libx264','-c:a','aac','-b:a','144k','-movflags','+faststart',out)
def cap(v):return max(0,min(1,v))
def ease(v):v=cap(v);return v*v*(3-2*v)
def lerp(a,b,u):return a+(b-a)*u
def rgb(h):return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def col(h,a=1):c.set_source_rgba(*rgb(h),cap(a))
def rect(x,y,w,h,r,fill,a=1):
    if w<=0 or h<=0:return
    r=min(r,w/2,h/2)
    c.new_path()
    for i,(u,v) in enumerate([(x+w-r,y+r),(x+w-r,y+h-r),(x+r,y+h-r),(x+r,y+r)]):
        c.arc(u,v,r,(i-1)*pi/2,i*pi/2)
    c.close_path();col(fill,a);c.fill()
def dot(x,y,r,h,a=1):
    if r<=0:return
    c.arc(x,y,r,0,2*pi);col(h,a);c.fill()
def line(x,y,u,v,h,w=3,a=1):
    c.move_to(x,y);c.line_to(u,v);c.set_line_width(w);col(h,a);c.stroke()
def txt(x,y,s,sz,h='ffffff',align=0,maxw=1180,a=1,font=None):
    # Lexend has no arrows, prime or not-equal sign, so those lines keep DejaVu.
    font=font or ('DejaVu Sans' if any(ch in '→≠′' for ch in str(s)) else 'Lexend800')
    c.select_font_face(font,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if font[0]=='D' else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(sz)
    l,t,w,k,_,_=c.text_extents(str(s))
    if w>maxw:
        c.set_font_size(sz*maxw/w);l,t,w,k,_,_=c.text_extents(str(s))
    c.move_to(x-l-w*(align+1)/2,y-t-k/2);col(h,a);c.show_text(str(s))
def glass(x,y,w,h,fill='142745'):
    rect(x,y,w,h,24,'ffffff',.12);rect(x+2,y+2,w-4,h-4,22,fill)
def bg(a,b):
    g=cairo.LinearGradient(0,0,1200,720);g.add_color_stop_rgb(0,*rgb(a));g.add_color_stop_rgb(1,*rgb(b));c.set_source(g);c.paint()
def glow(x,y,r,color,alpha):
    g=cairo.RadialGradient(x,y,1,x,y,r);g.add_color_stop_rgba(0,*rgb(color),alpha);g.add_color_stop_rgba(1,*rgb(color),0);c.set_source(g);c.paint()
gold='ffda65';mint='60f2cd';navy='111833';pale='b2c6e5';coral='ff8373'
def spark(x,y,r,color):
    for i in range(4):
        t=i*pi/2;line(x+cos(t)*r*.28,y+sin(t)*r*.28,x+cos(t)*r,y+sin(t)*r,color,max(1,r/6))
def star(x,y,r,green,t,i):
    c.save();c.translate(x,y);c.rotate(.10*sin(2.5*t+i));c.scale(r/50,r/50)
    for offset,h in [(6,'1d9c98' if green else 'ed8943'),(0,mint if green else gold)]:
        p=[(sin(i*pi/5)*(51 if i%2==0 else 29),offset-cos(i*pi/5)*(51 if i%2==0 else 29)) for i in range(10)]
        c.move_to(*p[0])
        for pt in p[1:]:c.line_to(*pt)
        c.close_path();col(h);c.set_line_join(cairo.LINE_JOIN_ROUND);c.set_line_width(9);c.stroke_preserve();c.fill()
    for d in [-1,1]:
        dot(d*20,8,4,'ff817b',.82)
        if (t+i*.39)%3.8<.11:line(d*12-3,0,d*12+3,0,navy,3)
        else:dot(d*12,0,4,navy);dot(d*12+1,-1,1.4,'ffffff')
    c.arc(0,4,8,.2,pi-.2);col(navy);c.set_line_width(3);c.stroke()
    c.restore()
def mascot(t):
    c.save();c.translate(160,337+8*sin(t*2.2));c.rotate(.07*sin(t*2))
    for d in [-1,1]:
        dot(52*d,-52,31,'9683ff');dot(52*d,-52,20,'f7aece')
        dot(72*d,48+8*sin(4*t+d),21,'ada0ff')
    rect(-78,-64,156,156,63,'ac9cff')
    rect(-66,-48,132,110,48,'fff2d8')
    for d in [-1,1]:
        dot(d*28,-2,10,navy);dot(d*28+4,-6,3,'ffffff');dot(d*43,19,8,'fb9faa')
    dot(0,9,7,navy);c.arc(0,14,13,.1,pi-.1);col(navy);c.set_line_width(4);c.stroke()
    c.restore()
rng=random.Random(33)
sky=[(rng.randrange(1280),rng.randrange(710),rng.uniform(.6,2.7)) for _ in range(100)]
def count(t,i,p):
    bg('241960','071838');glow(640,340,600,'6844de',.34)
    for x,y,r in sky:dot(x,y+4*sin(t+x),r,'fffaff',.6+.37*sin(t*2+y))
    for d in range(2):
        for j in range(10):
            dot(j*165-70+d*80+18*sin(.22*t+d),790+24*sin(j*8+d),150,'473888' if not d else '22265e')
    mascot(t)
    txt(160,480,'PIP',23,'d8caff')
    titles=['Help Pip light the sky!','Eight stars.','Five friends fly in!','How many empty spots?','Make ten!','How many are left?','Count on from ten!','Thirteen stars!','Your turn!']
    txt(640,79,titles[i],52,'fff9e5')
    glass(313,155,744,290,'121337')
    for j in range(10):
        x=389+j%5*148;y=230+j//5*140
        rect(x-63,y-62,126,124,23,'413979' if j<8 else '346166')
        rect(x-60,y-59,120,118,21,'211f50')
        if j>=8 and i<=4:
            txt(x,y,'?',48,mint,a=.66+.31*sin(t*5))
        if j<8:
            k=cap((t-.35-j*.21)/.54)
            if k>0:star(x,y-(1-ease(k))*160,47*ease(k),False,t,j)
    if i>=2:
        for j in range(5):
            x=395+147*j;y=528+6*sin(j+t*2.2)
            k=ease((p-j*.11)/.34) if i==2 else 1
            u=ease((p-.09-j*.37)/.32) if i==4 and j<2 else int(i>4 and j<2)
            if j<2:
                x=lerp(x,833+148*j,u);y=lerp(y,370,u)-105*sin(pi*u)
            bounce=1+.2*sin(pi*cap((p-.38-(j-2)*.15)/.24)) if i==6 and j>=2 else 1
            if k:star(x,y+195*(1-k),46*k*bounce,True,t,j+8)
            if i==6 and j>1 and p>.38+(j-2)*.15:txt(x,588,str(9+j),27,gold)
    if i>=7:
        for j in range(22):
            a=j*2.4;u=(t*.41+j*.44)%1
            spark(640+cos(a)*(410+200*u),305+sin(a)*(184+200*u),12*(1-u),[gold,mint,coral][j%3])
    msg=['','8','8 + 5','8 + ? = 10','8 + 2 = 10','10 + ?','10 + 3','10 + 3 = 13','8 + 5 = 13'][i]
    txt(680,641,msg,50,gold)

def car(x,y,t):
    c.save();c.translate(x,y)
    for z in range(3):line(-100,12*z,-200-47*sin(12*t+z),12*z,mint,3,.43)
    rect(-122,-3,230,44,18,mint)
    for j,h in enumerate([mint,navy]):
        c.move_to(-88+j*9,1);c.line_to(-48+j*4,-39+6*j);c.line_to(10,-39+6*j);c.line_to(68-10*j,1);c.close_path();col(h);c.fill()
    line(-21,-35,-21,0,mint,6);rect(-120,4,27,10,4,coral);rect(74,4,31,11,5,gold)
    txt(0,20,'03',28,navy)
    for d in [-72,65]:
        dot(d,35,29,'050821');dot(d,35,18,pale)
        for j in range(5):
            a=j*2*pi/5+t*17;line(d,35,d+15*cos(a),35+15*sin(a),navy,6)
    c.restore()
def race(t,i,p):
    bg('081631','171334');glow(340,360,560,'1b69cc',.26)
    txt(62,54,'TRACK  03    /    VELOCITY LAB',21,mint,-1)
    txt(1210,54,'s(t) = t²',30,'ffffff',1)
    heads=['Your speed display just died.','Freeze at 3 seconds.','Is 3 m/s the right call?','Average over the first 3 seconds','Zoom in on the final second.','What about the next second?','Shrink the gap from both sides.','Where does 6 come from?','Cancel h before taking the limit.','Speed recovered.','New run. Your call.']
    txt(640,126,heads[i],46)
    if i<2:
        u=3*cap(p*1.16) if i==0 else 3
        for j in range(24):
            x=j*60-45;h=35+75*sin(j*11)**2;rect(x,411-h,56,h,3,'294a76',.44)
            for k in range(3):rect(x+7+k*14,420-h,6,10,1,pale,.48)
        rect(0,406,1280,87,0,'314363')
        for j in range(15):rect(j*100,473,58,6,1,pale)
        for j in range(4):
            x=170+j*300;line(x,440,x,507,gold,3);txt(x,535,f'{3*j} m',25,pale)
        car(170+100*u*u,378,min(3,u))
        txt(226,237,f'{u:.2f} s',47,mint);txt(640,237,f'{u*u:.2f} m',47,gold);txt(1040,237,'?  m/s',47,coral)
        txt(640,613,'POSITION  /  TIME' if i==0 else '9 meters along the track',32,pale)
        return
    h=[0,0,-3,-3,-3+2*ease(p*1.6),1,-1+.99*ease(p),.65,.35,0,0][i]
    if i in (7,8):
        for j,s in enumerate(['[s(3 + h) − s(3)] / h','[(3 + h)² − 9] / h','(6h + h²) / h','h(6 + h) / h = 6 + h']):
            if i==7 and j>2:break
            w=ease((p-.25*j)*6) if i==7 else (1 if j!=3 else ease(p*4))
            txt(640,231+j*99+20*(1-w),s,45,mint if j==3 else 'ffffff',a=w)
        txt(640,611,'h = change in time     •     h ≠ 0',31,gold)
        return
    if i==10:
        car(180+845*p*p,390,p*3)
        line(0,455,1280,455,mint,4)
        txt(640,257,'s(t) = 2t²',71,gold)
        txt(640,560,'At 4 seconds, what does the speed display show?',36)
        return
    X=lambda u:100+136*u
    Y=lambda s:562-20*s
    for j in range(5):
        y=Y(4*j);line(100,y,712,y,pale,2,.18);txt(65,y,str(4*j),21,pale)
        x=X(j);line(x,210,x,562,pale,2,.18);txt(x,590,str(j),21,pale)
    txt(133,188,'meters',21,pale);txt(708,590,'seconds',21,pale)
    c.save();c.rectangle(98,200,615,366);c.clip()
    for j in range(87):
        u=j/20;line(X(u),Y(u*u),X(u+.05),Y((u+.05)**2),mint,6)
    hs=[h,-h] if i==6 else [h]
    for j,g in enumerate(hs):
        color=coral if j else gold
        line(X(0),Y(9-3*(6+g)),X(5),Y(9+2*(6+g)),color,4)
        if g:dot(X(3+g),Y((3+g)**2),10,color)
    c.restore()
    dot(X(3),Y(9),11,'ffffff');txt(457,337,'(3, 9)',23)
    glass(754,215,462,333)
    txt(985,269,['0 → 3 seconds','0 → 3 seconds',f'{3+h:.2f} → 3 seconds','3 → 4 seconds','TWO SECANTS',' ',' ','TANGENT'][i-2],27,pale)
    if i==6:
        txt(985,348,f'{6+h:.2f} m/s',43,gold);txt(985,419,f'{6-h:.2f} m/s',43,coral)
        txt(985,504,f'gap: {abs(h):.2f} seconds',25)
    else:
        txt(985,356,f'{6+h:.1f} m/s'+(' ?' if i==2 else ''),50,gold)
        txt(985,461,{2:'9 ÷ 3',3:'(9 − 0) / (3 − 0)',4:'(9 − 4) / (3 − 2)',5:'(16 − 9) / (4 − 3)',9:'s′(3) = 6'}[i],32,a=ease((p-.63)*6) if i==4 else 1)
    txt(640,638,'As h → 0,  6 + h → 6' if i==9 else 'Slope = change in position ÷ change in time',28,mint)

if key=='membership':
    # An eight-second group chat frames the original Blender receipt.
    surf=cairo.ImageSurface(cairo.FORMAT_RGB24,1280,720);c=cairo.Context(surf)
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    proc=sp.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr0','-s','1280x720','-r','24','-i','-','-i',str(source/'membership.mp4'),'-filter_complex','[0:v]format=yuv420p,setsar=1[a];[1:v]trim=duration=16,setpts=PTS-STARTPTS,setsar=1[b];[a][b]concat=n=2:v=1:a=0[out]','-map','[out]','-c:v','libx264','-preset','veryfast','-crf','16','cut/wall.mp4'],stdin=sp.PIPE)
    for frame in range(192):
        t=frame/24
        bg('111331','312553');glow(400,430,650,'585cff',.4)
        c.save();c.translate(0,35*t)
        for j in range(10):
            for k in range(5):
                x=55+k*100+23*sin(5*j+k);y=620-j*106+17*cos(8*k+j)
                dot(x,y,6,'0d1234')
                if (j+k)%3==1:continue
                c.save();c.translate(x,y);c.rotate(.85*sin(j+k*3))
                rect(-30,-11,72,35,15,'14112b');rect(-34,-19,72,33,15,[mint,coral,gold,'9485fb'][(j+k)%4]);dot(0,-3,4,navy);c.restore()
        c.restore()
        x=265+48*sin(2.6*t);y=410-21*t+11*sin(4*t)
        for d in [-1,1]:
            for arm in [True,False]:
                k=(1 if arm else -1);f=sin(t*3+d*k*pi/2)
                u=x+d*(107+19*f);v=y-k*(102+49*f)+(0 if arm else 46)
                mid=x+d*91
                tone='ff805d' if arm else '8386ff'
                line(x,y+(0 if arm else 66),mid,y-k*33+40,tone,32)
                line(mid,y-k*33+40,u,v,tone,25);dot(u,v,17,'ffd6ae' if arm else navy)
        rect(x-43,y-20,86,104,30,'ff805d');rect(x-42,y+53,84,12,5,navy)
        dot(x,y-43,34,'ffd6ae');rect(x-40,y-88,80,46,21,'11132b')
        glass(534,55,685,610,'10182f');txt(592,113,'FRIDAY CLIMB CLUB',27,mint,-1)
        for j,(start,msg) in enumerate([(0,'Climbing every Friday?'),(1.6,'4 Fridays. Count me in.'),(3.9,'$15 each time + $20 to join'),(5.4,'I have $60. Enough?')]):
            p=ease((t-start)/.34)
            if p:
                u=571+64*(j%2);v=168+j*112+45*(1-p)
                rect(u,v,550,88,27,mint if j%2 else '35456d',p)
                txt(u+275,v+44,msg,34,navy if j%2 else 'ffffff',maxw=512,a=p)
        surf.flush();proc.stdin.write(surf.get_data())
    proc.stdin.close();assert proc.wait()==0
    lines=['Your crew wants to climb four Fridays in a row.', 'You’ve got sixty dollars. Will that cover it?', 'Four visits. Fifteen dollars each.',"Sixty dollars. What’s missing?",'Add the joining fee, once. Twenty dollars.','Eighty dollars. What would visit five cost?']
    a=np.zeros(24*SR)
    for j,s in enumerate(lines):
        v=say(s);n=min(len(v),int((2.16 if j==3 else 3.64)*SR))
        k=SR*4*j+3600;a[k:k+n]=np.interp(np.linspace(0,len(v)-1,n),np.arange(len(v)),v)
    for j in range(4):cue(a,8.5+.79*j,255+40*j)
    for t in [.1,1.6,3.9,5.4]:cue(a,t,596,.22,.12)
    cue(a,15.9,0,.88,.29,'rush');cue(a,17,541,.61,.15,'bell');cue(a,20,695,.7,.13,'bell')
    write_track([(4*j,4*j+4,s) for j,s in enumerate(lines)])
    mix(a);encode('cut/wall.mp4',tmp/'membership.mp4',True)
    run('ffmpeg','-y','-loglevel','error','-ss','6','-i','cut/wall.mp4','-frames:v','1','-q:v','2',tmp/'membership.jpg')
    sys.exit()
if key=='primary':
    lines=[
    ('Pip needs your help! Can we light up the sky?',.7),
    ('Eight gold stars are ready.',.5),
    ('Here come five more! How many stars in all?',1.9),
    ('Ten spaces. Point to the empty ones. How many?',3),
    ('Two! Hop in. Nine, ten!',1),
    ('Look below. How many stars are still waiting?',2.8),
    ('Three! Count with me. Eleven, twelve, thirteen!',1),
    ('We just moved them. Eight plus five makes thirteen!',1),
    ('Your turn! What if Pip starts with nine and five more fly in?',1.4)]
    chapters=[0,3,4,6]
else:
    lines=[
    ('Your race car loses its speed display. The camera still tracks position.',.4),
    ('Freeze at three seconds. Position is time squared. So you’re nine meters down the track.',.5),
    ('Your teammate says nine divided by three. Is that your speed right now?',2.7),
    ('Three meters per second is the average over the first three seconds. Watch the slope change.',.4),
    ('From second two to second three, you move from four to nine meters. That’s five meters per second.',.4),
    ('From second three to four, you gain seven meters. Where would you put the instant speed?',1.9),
    ('Shrink both time gaps. The slopes close in on six from opposite sides.',.6),
    ('Call the time change h. Subtract the starting position, nine. Expand the square. The nines cancel.',.6),
    ('Factor out h. While the gap is nonzero, we can divide it out. That leaves six plus h.',.6),
    ('As h approaches zero, the slope approaches six. That tangent gives your velocity. Six meters per second.',.8),
    ('Your turn. Double the position function. What’s your velocity at four seconds?',1.3)]
    chapters=[0,2,4,7]
starts=[0];clips=[];subs=[]
for s,pause in lines:
    v=say(s);t=starts[-1]+.22;clips.append((int(t*SR),v))
    end=t+len(v)/SR
    parts=[s] if key=='primary' and len(s)<52 else re.split(r'(?<=[.!?]) +',s);den=sum(map(len,parts))
    for part in parts:
        u=t+(end-starts[-1]-.22)*len(part)/den
        subs.append((t,u,part));t=u
    starts.append(math.ceil((end+pause)*FPS)/FPS)
a=np.zeros(round(starts[-1]*SR))
for j,v in clips:a[j:j+len(v)]=v
for j in chapters:cue(a,starts[j],0,.45,.15,'rush')
if key=='primary':
    for j in range(8):cue(a,.69+.21*j,320+30*j)
    for i,n,b,d in [(2,5,.29,.11),(4,2,.4,.37),(6,3,.46,.15)]:
        for j in range(n):cue(a,starts[i]+(starts[i+1]-starts[i])*(b+j*d),488+70*j,.34,.12)
    for j in range(5):cue(a,starts[7]+.11*j,750+118*j,.84,.08,'bell')
else:
    cue(a,.1,57,3,.12)
    for j in (1,2,4,5,9,10):cue(a,starts[j],410,.36,.12,'bell')
    for j in range(10):cue(a,starts[6]+(starts[7]-starts[6])*(1-.86**j),330+j*24,.09,.07)
mix(a);write_track(subs)
(tmp/f'{key}.json').write_text(json.dumps([starts[i] for i in chapters]+[starts[-1]]))
surface=cairo.ImageSurface(cairo.FORMAT_RGB24,1280,720);c=cairo.Context(surface)
c.set_line_cap(cairo.LINE_CAP_ROUND)
proc=sp.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr0','-s','1280x720','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','cut/silent.mp4'],stdin=sp.PIPE)
for frame in range(round(starts[-1]*FPS)):
    t=frame/FPS;i=max(j for j,x in enumerate(starts) if x<=t)
    (count if key=='primary' else race)(t,i,(t-starts[i])/(starts[i+1]-starts[i]))
    surface.flush();proc.stdin.write(surface.get_data())
proc.stdin.close();assert proc.wait()==0
encode('cut/silent.mp4',tmp/f'{key}.mp4',True)
run('ffmpeg','-y','-loglevel','error','-ss',starts[3 if key=='primary' else 1]+.5,'-i','cut/silent.mp4','-frames:v','1','-q:v','2',tmp/f'{key}.jpg')
