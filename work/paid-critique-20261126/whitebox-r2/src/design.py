"""Author the repository director's four inputs. All subsequent pictures use its Canvas renderer."""
from pathlib import Path
import json
d=Path(__file__).resolve().parents[1]
labels=[];by_text={};beats=[];cues=[];shots=[];plans=[];textplan=[];sfx=[];notes=[]
def dump(name,value):(d/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def label(value):
    if value not in by_text:
        k='l'+str(len(labels)+1);by_text[value]=k;labels.append(dict(id=k,text=value))
    return {'labelId':by_text[value]}
def datarefs(o):
    wordkeys=('title','detail','eyebrow','label','button','text','value','status','unit','rootTitle')
    if isinstance(o,dict):return {k:label(v) if k in wordkeys and isinstance(v,str) else datarefs(v) for k,v in o.items()}
    if isinstance(o,list):return [datarefs(v) for v in o]
    return o
def comp(k,id,box,data,show=None,tone='gold',**opts):
    x,y,width,height=box;r=dict(id=id,kind=k,x=x,y=y,width=width,height=height,tone=tone,data=datarefs(data),**opts)
    if show:r['showEvent']=show
    return r
def poster(id,box,version=0):
    return comp('identity',id,box,dict(title='周末画展',image=f'media/proof-{version}.png',fit='full'),features=['stack'])
def tag(id,box,title,event,tone='accent',icon='check'):
    return comp('tag',id,box,dict(title=title,icon=icon),event,tone)
def opinion(id,box,title,detail,eye,ev=None):
    return comp('identity',id,box,dict(title=title,detail=detail,eyebrow=eye),ev,features=['stack'])
def match(source,to):
    return ('motion.component-handoff.v1','enter',30,dict(mode='match',roomReveal='left',pairs=[dict(from_=source,to=to)]))
def touch(ev,x,y,tone='gold'):
    return ('motion.contact-fx.v1',ev,18,dict(style='sparks',tone=tone,x=x,y=y,radius=.055,strength=.58))
def S(id,title,dur,ev,lines,form,subject,action,result,carry,components,poses=None,motions=(),sound=(),room='print',origin=''):
    sid='s'+str(id);bid='b'+str(id)
    E=lambda key:{'event':sid+'.'+key}
    visual=dict(question=title,form=form,subject=subject,action=action,result=result,continuity=carry)
    sh=dict(id=sid,beatId=bid,durationFrames=round(dur*60),intent=action+' '+carry,visual=visual,scene='scenes.canvas.v1',params={},events=[dict(id=name,frame=round(t*60)) for name,t in ev.items()],components=components,cues=[])
    if poses:
        who,x,h,keys=poses
        order=['idle','watch','scan','pause','point','ok']
        sh['poseAtlas']=dict(file=f'media/{who}.png',x=x,y=.78,height=h,poses=[dict(pose=p+str(j),at=E(e),sourceRect=[48*order.index(p),0,48,48]) for j,(e,p) in enumerate(keys)])
    P=dict(id=sid,actor=None,background=dict(file=f'media/{room}-room.png',kind='image'),motions=[])
    for j,(recipe,evname,length,par) in enumerate(motions):
        if 'pairs' in par:par['pairs']=[{'from':t['from_'],'to':t['to']}for t in par['pairs']]
        P['motions'].append(dict(id=f'm{j+1}',recipe=recipe,start=E(evname),durationFrames=length,target='scene',params=par))
    for j,(e,name,level,x) in enumerate(sound):
        sfx.append(dict(id=sid+'fx'+str(j+1),sound='synth.'+name+'.v1',at=E(e),level=level,x=x))
    tids=[]
    for j,(role,t,start,end) in enumerate([('title',title,'enter','exit')]+[('subtitle',*line)for line in lines]):
        cid=sid+'c'+str(j);cues.append(dict(id=cid,text=t,meaning=result));tids.append(cid)
        textplan.append(dict(cueId=cid,role=role));sh['cues'].append(dict(cueId=cid,start=E(start),end=E(end)))
    shots.append(sh);plans.append(P)
    beats.append(dict(id=bid,before=subject,change=action,result=result,carry=carry,cueIds=tids))
    notes.append([sid,origin,title,subject,action,result,carry])
A=(.29,.25,.33,.425); B=(.06,.25,.32,.425)
S(1,'有些批评，值得专门花钱买。',8,{'scan':.75,'bad':1.5,'today':3.5,'later':5.5},
 [('一个错误，今天有人指出来，你还来得及改。','enter','today'),('等到几个月后才发现，前面的工夫可能都白花了。','today','exit')],
 'scene','印前工作台上只有一张待印的画展海报。','制作者举起手机试扫样张；手机端亮出失效结果。等到开印的纸堆出现，再读出延迟发现的代价。','提前试出一个错，能省下后面的返工。','同一张画展样张移到审阅者手边。',[
 poster('proof',A),comp('action','phone',(.65,.26,.30,.29),dict(title='报名入口',label='试扫样张',button='扫码',detail='旧链接已失效',startEvent='bad'),'scan','danger'),
 comp('tray','run',(.66,.58,.27,.165),dict(title='待印的海报',items=[dict(event='today'),dict(event='later')]),'today')],
 ('maker',.19,.50,[('enter','watch'),('scan','scan'),('bad','pause'),('later','watch')]),sound=[('scan','click',.30,.31),('bad','blip',.29,.72),('later','paper-slide',.25,.78)],origin='原稿第 1 段')
S(2,'看出了错，为什么没开口？',9,{'look':1,'spot':2.5,'hold':4.5,'silent':6.5},
 [('提意见的人，要先花时间弄懂你在做什么。','enter','hold'),('就算看准了，他也得掂量，这话会不会伤关系。','hold','exit')],
 'scene','审阅者接过同一份纸样。','试扫后，他指向失效的报名入口；准备把意见说出来时，手收到下巴，草稿停在待发送。','看出问题和愿意开口，各有成本。','保留对方是否想听这个疑问，切到两组人的评分。',[
 poster('proof',(.32,.27,.32,.415)),opinion('draft',(.655,.265,.29,.275),'入口失效','这句话该说吗？','反馈草稿','spot'),tag('unsent',(.68,.58,.23,.095),'还没开口','hold','secondary','chat')],
 ('reader',.217,.51,[('enter','idle'),('look','scan'),('spot','point'),('hold','pause')]),
 [match('proof','proof')],[('spot','paper-slide',.3,.73)],origin='原稿第 2 段')
S(3,'有多想听到提醒？',11,{'giver':1,'gEnd':1.5,'swap':4.5,'recv':5,'rEnd':5.5,'gap':8},
 [('一组猜别人有多想听，另一组回答自己有多想听。','enter','swap'),('同样是十分制，换个位置，给出的平均分就变了。','swap','gap'),('准备开口的人，可能低估了你想听实话的程度。','gap','exit')],
 'bars','先看同一把十分尺。','第一根条从零伸到 6.2，停住供读。换到被提醒的人，第二根才从同一零点到 7.7。','自己想听的程度高于对方的估计。','带着这份落差，回到能明说来意的委托。',[
 comp('bars','scale',(.16,.23,.68,.48),dict(title='想听到提醒的程度',max=10,unit='分',items=[dict(label='猜对方多想听',value=6.2,event='giver',endEvent='gEnd'),dict(label='自己有多想听',value=7.7,event='recv',endEvent='rEnd')])),
 ],sound=[('gEnd','click',.22,.47),('rEnd','bell',.25,.62)],room='review',origin='原稿第 3 段 · Abi-Esber 等，2022，实验 1')
S(4,'把来意写在委托单上',8,{'paid':1,'ask':3.5,'sent':4.5,'reply':6},
 [('给审阅的工夫付报酬，也把来意说明白。','enter','ask'),('既然专门请他挑问题，那些碍于情面的话就好开口了。','ask','exit')],
 'chat','审阅者面对一张已约工时的委托单。','委托人先说明已约审阅工时，再发出请挑问题的请求；审阅者伸手答复，原先的草稿成为一条发出的意见。','费用支付了时间，委托消除了开口时的一层猜测。','把回复里的报名入口带进实际试错。',[
 comp('chat','talk',(.31,.22,.62,.46),dict(title='印前审阅',visibleRows=3,items=[dict(side='incoming',text='审阅工时已经约好。',event='paid'),dict(side='incoming',text='请直接挑出最影响报名的问题。',event='ask'),dict(side='outgoing',text='我扫过了，旧链接打不开。',event='reply')]))],
 ('reader',.18,.49,[('enter','idle'),('paid','watch'),('ask','pause'),('sent','point'),('reply','ok')]),sound=[('ask','click',.26,.62),('reply','pop',.34,.75)],origin='原稿第 4 段')
S(5,'零报名，错在哪一步？',8,{'zero':.5,'choice':3,'v1':3.5,'v2':4,'pick':5.5},
 [('自己做砸了，结果很清楚，原因还得猜。','enter','choice'),('如果猜错，下一轮也许只修好了小毛病。','choice','exit')],
 'choice','工作台上看见的是零份报名，旁边放着两个待查项。','报名数锁在零。两张候选纸签依次出现，先勾中海报配色，报名入口还没动。','从零报名本身看不出原因。','接住选中的配色，展示改过的海报。',[
 comp('metric','zero',(.065,.265,.30,.35),dict(title='收到报名',from_=0,to=0,startEvent='zero',endEvent='choice',unit='份'),'enter','danger'),
 comp('choice','guesses',(.405,.235,.53,.46),dict(title='先动哪一处？',items=[dict(title='海报配色',icon='grid',event='v1'),dict(title='报名入口',icon='search',event='v2')],selectedIndex=0,selectionEvent='pick'),'choice')],sound=[('pick','click',.29,.55)],origin='原稿第 5 段')
S(6,'懂行的人，能讲清这个“先”',9,{'scan':1,'fail':2,'why':3.5,'first':5.5,'late':7},
 [('换过配色，再扫一次，还是打不开。','enter','why'),('先改入口。入口不通，海报再好看也报不上名。','why','exit')],
 'process','新配色的画展样张到了审阅者手边。','手机试扫再次失败。审阅者指向样张，排查便签写明先改入口以及原因；配色排到后面。','知道哪一步阻断结果，才排得出先后。','排查顺序留住，转到专家和新手的估算实验。',[
 poster('proof',A,1),tag('dead',(.65,.225,.29,.11),'仍然无法报名','fail','danger','search'),
 comp('notebook','order',(.645,.395,.30,.31),dict(title='修改顺序',items=[dict(label='先改报名入口',detail='旧链接打不开',event='first'),dict(label='再看配色',detail='入口通了再试',event='late')]),'why')],
 ('reader',.19,.49,[('enter','idle'),('scan','scan'),('fail','pause'),('why','point'),('late','idle')]),sound=[('fail','blip',.27,.7),('first','paper-slide',.34,.67)],origin='原稿第 5–6 段')
S(7,'同样答应付费，请的是谁？',9,{'expert':1,'accurate':3.5,'new':5,'hold':7},
 [('估算实验里，事先答应付费的人更愿意听专家的建议。','enter','accurate'),('听专家建议后估得更准。换成新手，没见得更准。','accurate','exit')],
 'comparison','同一页上并排留出两个估算结果的位置。','先翻开专家卡，停在采用建议和估算更准的结果，再翻开新手卡，保留两边供读。','付费的效果取决于建议来自谁。','回到花钱的人，决定下一轮时间是否值得投入。',[
 comp('comparison','expertise',(.13,.22,.74,.50),dict(title='同一项估算任务 · 都事先答应付费',items=[dict(title='请专家',value='估得更准',detail='更愿意采用建议',event='expert',icon='search'),dict(title='请新手',value='准确度未见提高',detail='同样承诺付费',event='new',icon='person')]))],
 sound=[('expert','paper-slide',.30,.33),('new','paper-slide',.30,.66)],room='review',origin='原稿第 7 段 · Sniezek 等，2004')
S(8,'我会把自己的时间也算进去',8,{'quick':.5,'long':3.5,'now':5.5},
 [('再试一遍就能弄明白，我愿意自己试。','enter','long'),('做完整轮才知道改错了地方，那轮工夫谁也还不了我。','long','exit')],
 'comparison','两张工时签共用一张台面。','很快能验证的签先翻开。另一张签要占去一整轮；当先请人看的选项出现，工作时间也进了判断。','省下的试错时间是批评价值的一部分。','从一轮时间，转到哪些反馈反而让人多走弯路。',[
 opinion('quick',(.09,.285,.37,.31),'再试一遍','很快知道对错','我自己试','quick'),
 opinion('long',(.53,.285,.37,.31),'再做一轮','忙完才能知道改错了','先请人看','long'),
 tag('now',(.585,.63,.255,.095),'今天就能指出来','now','accent','clock')],sound=[('quick','paper-slide',.24,.30),('long','paper-slide',.26,.69)],origin='原稿第 8 段')
S(9,'批评也可能让人多走弯路',8,{'average':.5,'negative':3.5,'remain':6},
 [('很多实验放在一起看，得到反馈的人总体表现更好。','enter','negative'),('但在超过三分之一的比较里，得到反馈的一方反而更差。','negative','exit')],
 'comparison','研究汇总页先读所有比较的平均方向。','第一张纸露出总体改善，再翻开超过三分之一的负向比较；两种量分开书写。','平均改善能与相当多的负向比较同时存在。','把注意力落到一条会把人带偏的具体批评上。',[
 comp('comparison','outcomes',(.13,.22,.74,.50),dict(title='把反馈实验放在一起看',items=[dict(title='总体平均',value='表现更好',icon='grid',event='average'),dict(title='表现更差的比较',value='超过三分之一',icon='search',event='negative')]))],sound=[('average','paper-slide',.23,.33),('negative','click',.32,.67)],room='review',origin='原稿第 9 段 · Kluger 与 DeNisi，1996')
S(10,'一句话，把注意力带到哪儿？',8,{'praise':.5,'personal':3,'withdraw':4.5,'return':6.5},
 [('只给好话，我带走的还是原来的问题。','enter','personal'),('光顾着数落我，我开始琢磨“我这个人到底行不行”。','personal','exit')],
 'chat','作者还拿着一份报名没走通的样张。','聊天框先来一句好话，入口仍待修。数落人的第二句出来后，作者从看纸变成收手低头。','注意力离开手头的事，具体问题被搁置。','回到桌上的纸样，把评价重新指向一处可改的位置。',[
 comp('chat','words',(.32,.23,.57,.43),dict(title='收到的两句话',visibleRows=2,items=[dict(side='incoming',text='挺好看的！',event='praise'),dict(side='incoming',text='你怎么连这个也做不好？',event='personal')])),
 tag('pending',(.40,.69,.30,.092),'报名入口仍待修','praise','danger','paper')],
 ('maker',.19,.51,[('enter','watch'),('praise','idle'),('personal','pause'),('return','watch')]),sound=[('praise','pop',.24,.48),('personal','blip',.25,.56)],origin='原稿第 9–10 段')
S(11,'一句批评，可以这样验',10,{'where':.5,'why':2.5,'change':5,'scan':6.5,'open':7.5},
 [('指出哪一处，讲清为什么。','enter','change'),('改过以后，再试一次，看看他说得对不对。','change','open'),('这一次，报名页打开了。','open','exit')],
 'process','作者带着有依据的批注回到样张。','反馈写出位置和依据，制作者拿起手机测试换了新码的样张。成功状态在扫码后出现，末态留给阅读。','批评给了一项能复试的修改。','同一份修订样张交给印前台，延续成功状态。',[
 poster('previous',A,1),{**poster('fixed',A,2),'showEvent':'change'},
 tag('new-code',(.35,.695,.205,.075),'已换新码','change','accent','check'),comp('notebook','fix',(.645,.21,.31,.31),dict(title='样张批注',items=[dict(label='位置',detail='海报右下角',event='where'),dict(label='依据',detail='旧码指向失效页面',event='why')])),
 comp('action','open',(.65,.55,.295,.20),dict(title='复试新码',label='样张二维码',button='试扫',detail='报名页已打开',startEvent='open'),'change','accent')],
 ('maker',.19,.50,[('enter','watch'),('where','point'),('change','idle'),('scan','scan'),('open','ok')]),sound=[('where','paper-slide',.25,.68),('scan','click',.28,.32),('open','bell',.36,.77)],origin='原稿第 10 段')
S(12,'趁事情还改得动',8,{'ready':1,'pass':2.5,'free':4.5},
 [('有人肯把问题和依据都讲清楚，分文不收也一样值钱。','enter','free'),('有些错，今天听一句就能改。','free','exit')],
 'scene','修订样张回到开场的印前台。','同一份样张从作者手边移到待印位置，纸签盖上试扫通过。结尾停在能直接使用的样张上。','事情仍可改动时，一句具体的批评最有用。','保持通过状态，音乐收尾。',[
 poster('approved',(.34,.22,.38,.48),2),tag('ok',(.69,.46,.245,.11),'试扫通过','pass','accent','check')],
 ('maker',.17,.47,[('enter','idle'),('ready','watch'),('pass','ok')]),[match('fixed','approved')],[('pass','bell',.33,.73)],origin='原稿第 10–11 段')
# Normalise the reserved Python spelling before validation.
for sh in shots:
    for c in sh['components']:
        if 'from_' in c['data']:c['data']['from']=c['data'].pop('from_')
seconds=sum(s['durationFrames'] for s in shots)/60
dump('brief.json',dict(schemaVersion=1,id='paid-critique-r2',idea='有些批评，值得专门花钱买。',audience='正在独自做项目、考虑是否要请人细看的人',takeaway='趁还改得动，请能给出问题位置、依据和验证办法的人细看。',durationRangeSeconds=[seconds,seconds],constraints=['用户原稿为内容源；本版只压缩上屏文字。','无口播。仓库原创《暖光》，120 BPM；事件音效与组件触点共用分镜事件。','当前仓库系列：超粗像素人物以完整姿态回应事件，印前台和样张是本片场所与道具。造型与坐标为导演白模占位。','样张和报名链接为演示情境，三处研究另画图解。']))
dump('script.json',dict(schemaVersion=1,beats=beats,cues=cues,labels=labels))
dump('storyboard.json',dict(schemaVersion=1,shots=shots))
dump('production-plan.json',dict(schemaVersion=1,id='paid-critique-production',title='有些批评，值得专门花钱买',output=dict(fps=60,width=1920,height=1080,nativeWidth=320,nativeHeight=180),style='style.pixel-editorial.v1',renderBackend='canvas',seed=134,audioMode='sfx-only',masterGain=1.55,shots=plans,text=textplan,audio=sfx,bgm=dict(id='warm-score',file='media/warm.wav',at={'event':'s1.enter'},end={'event':'s12.exit'},gain=.65,loop=True,fadeInFrames=0,fadeOutFrames=72,title='暖光',artist='本仓库 BGM 系统')))
(d/'分镜.md').write_text('# 有些批评，值得专门花钱买\n\n无口播动态白模 · R2。样张和角色造型供本片排练。\n\n'+'\n\n'.join(f'## {sid.upper()}　{title}\n\n{origin}。{subject}{action}{result}\n\n接镜采用以下安排。{carry}'for sid,origin,title,subject,action,result,carry in notes)+'\n')
print(f'{len(shots)} shots, {len(cues)} screen cues, {seconds:g} s')
