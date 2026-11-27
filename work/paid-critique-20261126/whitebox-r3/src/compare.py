"""Two synchronized ten-second takes from the exported whiteboxes."""
from pathlib import Path
from subprocess import run
import json
from PIL import Image, ImageDraw, ImageFont

root=Path(__file__).resolve().parents[1]
versions=[root.parent/'whitebox-r2',root]
takes=[json.loads((v/'exports/whitebox-take.json').read_text()) for v in versions]
shots=[]
for v in versions:
    timeline=json.loads((v/'video/build/resolved-timeline.json').read_text())
    shots.append(next(s for s in timeline['shots'] if s['id']=='s11'))
assert shots[0]['durationFrames']==shots[1]['durationFrames']==600
w,h=1536,66
header=Image.new('RGB',(w,h),'#151b21');d=ImageDraw.Draw(header)
font=ImageFont.truetype('/System/Library/Fonts/STHeiti Medium.ttc',28)
for x,label in [(36,'上一版  R2'),(805,'这一版  R3')]:
    d.text((x,29),label,font=font,fill='#f6f2e5',anchor='lm')
d.rectangle((768,0,770,h),fill='#555c5e')
png=root/'.tmp'/'compare-head.png';header.save(png)
args=['ffmpeg','-y','-v','error']
for v,s,t in zip(versions,shots,takes):
    args+=['-ss',str(s['startFrame']/60),'-t','10','-i',str(v/'exports'/t['video'])]
args+=['-i',str(png),'-filter_complex',
       '[0:v]scale=768:432,setsar=1[a];[1:v]scale=768:432,setsar=1[b];[a][b]hstack=inputs=2,drawbox=x=767:y=0:w=3:h=ih:color=0x555c5e:t=fill,pad=iw:ih+66:0:66[base];[base][2:v]overlay=0:0,format=yuv420p[v]',
       '-map','[v]','-map','1:a:0','-t','10','-c:v','libx264','-preset','veryfast','-crf','17','-c:a','aac','-b:a','160k',
       '-movflags','+faststart',str(root/'exports'/'换码复试-新旧同屏.mp4')]
run(args,check=True)
