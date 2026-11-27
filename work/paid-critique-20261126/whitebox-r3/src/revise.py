"""Build this revision's four authored director sources from the preserved R2."""
import json
from pathlib import Path
from contact import ROOT, make_atlas, time_strip

BASE=ROOT.parent/'whitebox-r2'
def read(n): return json.loads((BASE/(n+'.json')).read_text())
def write(n,v): (ROOT/(n+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
brief,script,board,plan=map(read,['brief','script','storyboard','production-plan'])
lengths=[7.5,8,9,7.5,7.5,8.5,8.5,7,7.5,7.5,10,6.5]
beats={
  's1':{'scan':1,'bad':2}, 's3':{'swap':3,'recv':3.5,'rEnd':4.5,'gap':6},
  's6':{'scan':1.5,'fail':2.5,'why':4},'s8':{'long':3,'now':5},
  's11':{'change':5,'scan':6.5,'open':7.5},'s12':{'ready':1,'pass':2.5,'free':3.75}}
descriptions={
 's1':'纸样从左边上桌，手握手机进画，对准报名码。扫描线走完才出现叉号。手机退出后，另三张印样陆续压上来。',
 's2':'审阅者往纸样靠近，指向报名入口；临开口手收回来，人也退了半步，意见停在草稿里。',
 's6':'改色的纸样沿旧样边缘滑齐，山形和报名码落回原位。同一部手机复扫，再次显示叉号。右边的修改顺序随后出现。',
 's8':'短纸带在一次试验下面展开，几乎马上停住。另一条纸带要跨过更多刻度才走完。两段纸带停在同一排尺线上。',
 's10':'看到数落后，制作者收手，人也往后缩。留一拍，再抬头看向那张还没改的纸样。',
 's11':'指尖先点出海报右下角的码。一只手夹住新码贴纸，拖到旧码上按实，松手退出。另一只手持手机对准同一处，扫描线走完，屏幕才显示勾号。',
 's12':'滚轮转动，通过复试的同一张样稿从出纸口送出；印章落在右下角，抬起时留下通过标记。'}
brief['id']='paid-critique-r3'
brief['durationRangeSeconds']=[sum(lengths),sum(lengths)]
plan['id']='paid-critique-production-r3'
keep={'s1':{'phone','run'},'s6':{'dead','order'},'s11':{'fix','open'},'s12':{'ok'}}
for ix,(s,p,b,seconds) in enumerate(zip(board['shots'],plan['shots'],script['beats'],lengths)):
    sid=s['id'];s['durationFrames']=round(seconds*60)
    for e in s['events']:
        if e['id'] in beats.get(sid,{}): e['frame']=round(beats[sid][e['id']]*60)
    if sid in descriptions:
        s['visual']['action']=descriptions[sid];s['intent']=descriptions[sid]+' '+s['visual']['continuity'];b['change']=descriptions[sid]
    if sid in keep:
        s['components']=[c for c in s['components'] if c['id'] in keep[sid]]
        s['poseAtlas']=make_atlas(sid,seconds)
    if sid=='s2':
        p['motions']=[]
        s['components'][0]['entryFrom']=[.12,.29]
    if sid=='s12':
        p['motions']=[]
        s['components'][0].update(x=.661,y=.43,width=.274,height=.14)
    if sid=='s8':
        s['poseAtlas']=time_strip()
        s['components'][-1].update(y=.678)
    if sid in ('s2','s4','s10'):
        recipe='motion.layer-move.v1'
        changes={'s2':[('look',0,.056),('hold',.056,-.019)], 's4':[('ask',0,.025),('reply',.025,.063)],'s10':[('personal',0,-.044),('return',-.044,0)]}[sid]
        for event,start,end in changes:
            p['motions'].append({'id':'step-'+event,'recipe':recipe,'target':'scene','start':{'event':sid+'.'+event},'durationFrames':24,'params':{'layer':'actor','xFrom':start,'xTo':end,'ease':'inOut'}})
    print(sid,s['durationFrames'],len((s.get('poseAtlas') or {}).get('poses',[])))
for cue in plan['audio']:
    event=cue['at']['event']
    if event in ('s1.bad','s6.fail','s11.open','s11.change','s12.pass','s6.scan','s1.scan','s11.scan'):
        cue['x']=.44
for n,obj in [('brief',brief),('script',script),('storyboard',board),('production-plan',plan)]: write(n,obj)
