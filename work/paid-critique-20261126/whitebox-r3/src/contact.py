"""Pose cells for hands, exhibition proof and printing press on the native pixel grid."""
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
INK = '#222831'
DEEP = '#303947'
PAPER = '#f5edd0'
MID = '#aaa797'
SKIN = '#dec3a6'
SHADE = '#a78672'
CUFF = '#788999'
FONT_PATH = '/System/Library/Fonts/STHeiti Medium.ttc'
TITLE = ImageFont.truetype(FONT_PATH, 11)
SMALL = ImageFont.truetype(FONT_PATH, 7)
BOUNDS = (3, 26, 201, 146)


def ease(t, start, end):
    u = min(1, max(0, (t-start)/(end-start)))
    return u*u*(3-2*u)


def mix(a, b, u):
    return round(a+(b-a)*u)


def code(draw, x, y, unit, new=False):
    # A schematic code. Its three finder marks stay legible when the hand moves.
    rng = random.Random(324 if new else 831)
    draw.rectangle((x-2, y-2, x+13*unit+1, y+13*unit+1), fill='white')
    for j in range(13):
        for i in range(13):
            if (i<5 and j<5) or (i>=8 and j<5) or (i<5 and j>=8):
                continue
            if rng.randrange(2):
                draw.rectangle((x+i*unit,y+j*unit,x+(i+1)*unit-1,y+(j+1)*unit-1), fill=INK)
    for a,b in [(0,0),(8,0),(0,8)]:
        for inset,color in [(0,INK),(1,'white'),(2,INK)]:
            draw.rectangle((x+(a+inset)*unit,y+(b+inset)*unit,
                            x+(a+5-inset)*unit-1,y+(b+5-inset)*unit-1), fill=color)


def proof(d, x, y, tone, new=False):
    d.rectangle((x+2,y+3,x+148,y+86),fill=INK)
    d.rectangle((x,y,x+146,y+83),fill=PAPER,outline=INK,width=2)
    d.rectangle((x+6,y+7,x+38,y+9),fill='#687367')
    d.text((x+6,y+16),'周末画展',font=TITLE,fill=INK)
    d.line((x+7,y+35,x+61,y+35),fill=MID)
    for i,n in enumerate([51,39,44]):
        d.rectangle((x+8,y+55+4*i,x+8+n,y+55+4*i),fill='#999783')
    d.rectangle((x+7,y+75,x+22,y+77),fill='#717367')
    # Two print proofs keep the motif and QR in the same place.
    d.rectangle((x+75,y+6,x+139,y+45),fill=tone)
    d.rectangle((x+122,y+10,x+131,y+19),fill='#fff6cd')
    d.polygon([(x+75,y+42),(x+93,y+19),(x+112,y+40),(x+123,y+26),(x+139,y+41),(x+139,y+45),(x+75,y+45)],fill='#465646')
    d.text((x+69,y+56),'报名',font=SMALL,fill=INK)
    code(d,x+108,y+51,2,new)


def sleeve(d, points, color):
    d.polygon(points,fill=color)
    d.line(points+[points[0]],fill=INK,width=2)


def phone(d, cx, cy, phase, sweep, good):
    # Right hand grips the side of the phone. Both move in the same coordinate system.
    x,y=cx-25,cy-32
    sleeve(d,[(x+37,y+39),(x+53,y+35),(x+63,y+45),(x+68,y+61),(x+89,y+82),(x+73,y+91),(x+46,y+70),(x+32,y+62)],SKIN)
    sleeve(d,[(x+61,y+60),(x+68,y+54),(x+95,y+75),(x+88,y+92),(x+73,y+92),(x+55,y+70)],CUFF)
    d.line((x+65,y+57,x+55,y+70),fill='#d2d5cd',width=3)
    d.rounded_rectangle((x,y,x+49,y+64),radius=5,fill=INK,outline='#141a21',width=2)
    d.rectangle((x+3,y+2,x+45,y+3),fill='#a5afb4')
    d.rectangle((x+18,y+5,x+31,y+6),fill='#8e9c9e')
    d.rectangle((x+4,y+10,x+45,y+56),fill='#c7d0c2')
    if phase=='result':
        d.rectangle((x+4,y+10,x+45,y+56),fill='#e5efe1' if good else '#c8b8ad')
        d.ellipse((cx-13,cy-13,cx+13,cy+13),fill=DEEP)
        if good:
            d.line([(cx-8,cy),(cx-3,cy+5),(cx+7,cy-6)],fill='white',width=4)
        else:
            for a,b in [(-5,5),(5,-5)]:
                d.line((cx+a,cy-5,cx+b,cy+5),fill='white',width=3)
        d.rectangle((x+14,y+50,x+35,y+51),fill='#667269')
    else:
        code(d,cx-13,cy-13,2,good)
        for sx,sy in [(-1,-1),(-1,1),(1,-1),(1,1)]:
            ax,ay=cx+sx*18,cy+sy*18
            d.line([(ax-5*sx,ay),(ax,ay),(ax,ay-5*sy)],fill=INK,width=2)
        if phase=='scan':
            line=round(cy-15+30*sweep)
            d.rectangle((cx-18,line+1,cx+18,line+2),fill=INK)
            d.rectangle((cx-18,line-1,cx+18,line),fill='#fffae6')
    d.rectangle((x+19,y+60,x+30,y+61),fill='#85919a')
    d.rounded_rectangle((x+44,y+30,x+54,y+48),radius=4,fill=SHADE,outline=INK)
    d.rounded_rectangle((x+45,y+31,x+52,y+41),radius=3,fill=SKIN)
    d.line((x+47,y+32,x+50,y+32),fill='#f8e6ce')


def left_hand(d, x, y):
    # The index fingertip ends at (x,y); the wrist leads out of the shot on the left.
    def shift(points): return [(x+a,y+b) for a,b in points]
    sleeve(d,shift([(-68,-28),(-48,-27),(-33,-20),(-23,-19),(-5,-9),(1,-4),(1,0),(-3,2),(-19,-4),(-14,2),(-14,8),(-18,11),(-32,9),(-49,1),(-67,0)]),SKIN)
    d.line(shift([(-30,-11),(-16,-6),(-12,-2)]),fill=SHADE,width=2)
    d.rectangle((x-7,y-6,x-3,y-4),fill='#f8e6ce')
    sleeve(d,shift([(-105,-39),(-54,-30),(-58,4),(-106,-2)]),CUFF)
    d.line(shift([(-53,-29),(-57,2)]),fill='#d2d5cd',width=3)


def bench(d):
    d.rectangle((8,34,197,141),fill='#353e46',outline=INK,width=2)
    d.line((11,35,194,35),fill='#7b8583',width=2)
    for x in range(14,194,8):
        d.line((x,137,x,133 if (x-14)%32==0 else 135),fill='#8b9286')


def scan_cell(shot, frame):
    t=frame/60
    im=Image.new('RGBA',(320,180)); d=ImageDraw.Draw(im)
    bench(d)
    x,y=20,43
    if shot=='s1':
        x-=round(60*(1-ease(t,0,.42)))
    tone='#667e74' if shot=='s1' or (shot=='s6' and t<.5) else '#ad98bd'
    new=shot=='s11' and t>=4.95
    proof(d,x,y,tone,new)
    if shot=='s6' and t<1.06:
        # The new colour proof slides on top: registration marks and QR coincide.
        overlay=Image.new('RGBA',(320,180))
        proof(ImageDraw.Draw(overlay),x+round(143*(1-ease(t,0,.75))),y-2+round(2*ease(t,.75,.95)),'#ad98bd')
        im.alpha_composite(overlay.crop((9,35,196,133)),dest=(9,35))
    if shot=='s11':
        if .32<=t<2.13:
            u=ease(t,.32,.83)*(1-ease(t,1.63,2.13))
            left_hand(d,mix(-4,125,u),mix(69,97,u))
        if 3.08<=t<5.86:
            carry=ease(t,3.08,4.77)
            sx=mix(53,128,carry); sy=mix(65,94,carry)-round(9*math.sin(math.pi*carry))
            if t<4.96:
                d.rectangle((sx-3,sy-3,sx+30,sy+30),fill='#504e48')
                d.rectangle((sx-3,sy-4,sx+28,sy+28),fill='white',outline=INK)
                code(d,sx,sy,2,True)
                d.polygon([(sx+21,sy-4),(sx+28,sy+3),(sx+21,sy+3)],fill=MID)
            release=ease(t,5.03,5.86)
            left_hand(d,mix(sx+3,-15,release),mix(sy+6,70,release))
    timings={'s1':(.48,1.12,1.17,2.0,3.46,4.00),
             's6':(1.02,1.55,1.60,2.5,3.75,4.34),
             's11':(5.77,6.48,6.50,7.50,8.84,9.52)}
    start,aligned,scan,result,away,gone=timings[shot]
    if start<=t<gone:
        u=ease(t,start,aligned)
        v=ease(t,away,gone)
        cx=mix(203,141,u)+round(v*62); cy=mix(169,107,u)+round(v*62)
        state='result' if t>=result else ('scan' if t>=scan else 'align')
        phone(d,cx,cy,state,ease(t,scan,result),shot=='s11')
    if shot=='s1' and t>=4.0:
        # An accumulating print run visibly changes the scale of a late discovery.
        for i in range(3):
            a=4.0+i*.28
            if t<a: continue
            dx=mix(118,0,ease(t,a,a+.42))
            px=39+dx+i*3; py=53+i*4
            proof(d,px,py,tone)
    return im.crop(BOUNDS)


def press_cell(frame):
    t=frame/60
    im=Image.new('RGBA',(320,180)); d=ImageDraw.Draw(im)
    bench(d)
    d.rounded_rectangle((24,40,180,106),radius=5,fill='#a9b2af',outline=INK,width=3)
    d.rectangle((31,46,171,53),fill='#cbd1c9')
    for i in range(5): d.rectangle((37+5*i,56,39+5*i,61),fill='#73827e')
    d.rectangle((141,47,165,59),fill=DEEP)
    d.rectangle((146,51,160,54),fill='#cfdbc7')
    d.rectangle((35,68,169,80),fill=INK)
    d.polygon([(41,78),(161,78),(180,132),(22,132)],fill='#626d70',outline=INK)
    out=math.floor(51*ease(t,.22,1.88))
    if out:
        sheet=Image.new('RGBA',(148,87));proof(ImageDraw.Draw(sheet),0,0,'#ad98bd',True)
        sheet=sheet.resize((99,56),Image.Resampling.NEAREST)
        im.alpha_composite(sheet.crop((0,56-out,99,56)),dest=(53,77))
    for a in (45,147):
        d.ellipse((a-4,68,a+5,77),fill='#d5d6ca',outline=INK,width=2)
        ang=12*ease(t,.22,1.88)
        d.line((a,72,a+round(3*math.sin(ang)),72+round(3*math.cos(ang))),fill=INK,width=2)
    down=ease(t,1.94,2.46); up=ease(t,2.58,3.11)
    if 1.94<=t<3.11:
        stamp_x=round(126-36*down+39*up)
        stamp_y=round(49+60*down-72*up)
        d.rounded_rectangle((stamp_x-6,stamp_y-21,stamp_x+6,stamp_y-2),radius=3,fill='#9c8675',outline=INK,width=2)
        d.rectangle((stamp_x-12,stamp_y-3,stamp_x+12,stamp_y+2),fill='#4c575a',outline=INK,width=2)
    if t>=2.58:
        d.rectangle((78,109,102,119),fill=PAPER,outline=INK,width=2)
        d.line([(83,114),(87,117),(96,111)],fill='#394e41',width=2)
    return im.crop(BOUNDS)


def make_atlas(shot, seconds):
    cells=[]; indices={}; keys=[]
    for f in range(0,round(seconds*60),4):
        cell=press_cell(f) if shot=='s12' else scan_cell(shot,f)
        sig=cell.tobytes()
        if sig not in indices:
            indices[sig]=len(cells);cells.append(cell)
        n=indices[sig]
        if not keys or keys[-1][1]!=n: keys.append((f,n))
    assert len(keys)<=120, (shot,len(keys))
    w,h=cells[0].size; cols=8
    atlas=Image.new('RGBA',(cols*w,math.ceil(len(cells)/cols)*h))
    for n,cell in enumerate(cells):
        atlas.paste(cell,(n%cols*w,n//cols*h))
    file='media/contact-'+shot+'.png'
    atlas.save(ROOT/file,optimize=True)
    poses=[{'pose':'step'+str(k),'at':{'event':shot+'.enter','offsetFrames':f},
            'sourceRect':[n%cols*w,n//cols*h,w,h]} for k,(f,n) in enumerate(keys)]
    return {'file':file,'x':(BOUNDS[0]+w/2)/320,'y':BOUNDS[3]/180,'height':h/180,'poses':poses}


def time_strip():
    bounds=(22,107,295,130)
    coords=[(30,2,.5,1.12),(171,9,3.12,4.72)]
    images=[]; poses=[]; previous=None
    for f in range(0,330,4):
        t=f/60
        im=Image.new('RGBA',(320,180)); d=ImageDraw.Draw(im)
        for x,steps,a,b in coords:
            if t<a: continue
            reach=round(12*steps*ease(t,a,b))
            d.rectangle((x,111,x+reach+3,119),fill='#272e35')
            d.rectangle((x,110,x+reach,117),fill=PAPER)
            for h in range(6,reach,12):
                d.line((x+h,110,x+h,115),fill='#898b80')
            d.rectangle((x+reach,109,x+reach+3,118),fill='#acb3a9',outline=INK)
        im=im.crop(bounds); key=im.tobytes()
        if key==previous: continue
        previous=key
        n=len(images); images.append(im)
        poses.append({'pose':'unroll'+str(n),'at':{'event':'s8.enter','offsetFrames':f},'sourceRect':[n%4*273,n//4*23,273,23]})
    atlas=Image.new('RGBA',(4*273,math.ceil(len(images)/4)*23))
    for n,im in enumerate(images): atlas.paste(im,(n%4*273,n//4*23))
    file='media/time-roll.png';atlas.save(ROOT/file,optimize=True)
    return {'file':file,'x':158.5/320,'y':130/180,'height':23/180,'poses':poses}
