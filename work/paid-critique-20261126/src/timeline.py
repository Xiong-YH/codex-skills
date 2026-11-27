"""Build frame-accurate caption, shot and sound timing from the recorded utterances."""
import json, subprocess, wave, math, re
from pathlib import Path
import numpy as np
root = Path(__file__).resolve().parents[1]
fps, rate = 24, 24000
frame_samples = rate//fps
shots, voice, head = [], [], 0
for line in (root/'src/分镜.txt').read_text().splitlines():
    if line.startswith('# '):
        title, action = line[2:].split(' | ')
        shots.append(dict(id=f'S{len(shots)+1:02}',title=title,action=action,cues=[]))
    elif line.strip():
        shots[-1]['cues'].append(dict(text=line.strip()))
def silent(frames):
    return np.zeros(frames*frame_samples,np.float32)
for si, shot in enumerate(shots):
    shot['start']=head
    for ci, cue in enumerate(shot['cues']):
        source=root/'.tmp'/f'{si+1:02}-{ci+1:02}.aiff'
        raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(source),'-ac','1','-ar',str(rate),'-f','f32le','-'])
        pcm=np.frombuffer(raw,dtype='<f4')
        audible=np.flatnonzero(abs(pcm)>0.0015)
        assert len(audible)>rate//25, source
        a=max(0,audible[0]-int(.045*rate)); b=min(len(pcm),audible[-1]+int(.075*rate))
        spoken=pcm[a:b].copy()
        tail=ci==len(shot['cues'])-1
        pause=(.38 if tail else .18 if cue['text'][-1] in '。？' else .085)
        padding=int(.18*rate) if ci==0 else 0
        if tail and si==len(shots)-1: pause=1.15
        frames=math.ceil((padding+len(spoken)+rate*pause)/frame_samples)
        clip=silent(frames);clip[padding:padding+len(spoken)]=spoken
        cue.update(start=head, frames=frames)
        voice.append(clip);head+=frames
    shot['frames']=head-shot['start']
def write_pcm(path,x):
    with wave.open(str(path),'wb') as out:
        out.setnchannels(1);out.setsampwidth(2);out.setframerate(rate)
        out.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
narration=np.concatenate(voice)
narration*=0.87/max(abs(narration))
write_pcm(root/'media/narration.wav',narration)
# An foley cue is keyed to the same spoken beat as its visible contact.
events=[(1,1,1.75,'stop'),(4,3,.75,'paper'),(6,2,1.65,'stop'),(7,3,.42,'mark'),
        (12,3,2.58,'cup'),(14,2,2.58,'cup')]
fx=narration*0
rng=np.random.default_rng(58)
audio=[]
for s,c,offset,kind in events:
    fr=shots[s-1]['cues'][c-1]['start']+round(offset*fps)
    t=np.arange(int(.42*rate))/rate
    hz={'stop':290,'cup':780,'mark':480,'paper':150}[kind]
    if kind=='paper' or kind=='mark':
        sig=rng.normal(0,1,len(t))*.018*np.exp(-t*28)*np.minimum(t*300,1)
    else:
        sig=(np.sin(2*np.pi*hz*t)+.30*np.sin(2*np.pi*hz*1.51*t))*.072*np.exp(-t*(22 if kind=='stop' else 13))*np.minimum(1,t*750)
    at=fr*frame_samples
    fx[at:at+len(t)]+=sig
    audio.append(dict(frame=fr,kind=kind))
write_pcm(root/'media/whitebox-mix.wav',narration+fx)
film=dict(title='有些批评，值得专门花钱买',revision=1,format=[1280,720],fps=fps,frames=head,shots=shots,foley=audio)
(root/'白模工程.json').write_text(json.dumps(film,ensure_ascii=False,indent=2)+'\n')
def stamp(fr):
    ms=round(fr*1000/fps)
    return '%02d:%02d:%02d,%03d'%(ms//3600000,ms//60000%60,ms//1000%60,ms%1000)
cues=[c for s in shots for c in s['cues']]
(root/'exports/原稿字幕.srt').write_text('\n\n'.join(f"{i+1}\n{stamp(c['start'])} --> {stamp(c['start']+c['frames'])}\n{c['text']}" for i,c in enumerate(cues))+'\n')
print(f'{len(shots)} shots, {len(cues)} cues, {head} frames, {head/fps:.2f} seconds')
