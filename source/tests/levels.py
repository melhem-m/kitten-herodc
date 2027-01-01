import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
import json
BOT='''(a)=>{ const {kind,x,y,diff,mult}=a; const S=G.state,P=G.player,K=G.keys; G.save.diff=diff; G.save.passes.speed=mult?1:0; G.state.playing=true;
 kind=='c'?G.startLevel(x,y):G.startMode(x);
 let mg=105,tries=1,t=0,best=0; const res=()=>{K.left=K.right=false};
 for(let f=0;f<60*900;f++){ G.update(1/60); t++; best=Math.max(best,S.collected);
  if(S.won)return {won:true,tries,sec:Math.round(S.time),bumps:S.bumps,hearts:S.hearts};
  if(S.lost){ tries++; mg=85+Math.random()*70; if(tries>60)return {won:false,tries,best,total:S.total}; kind=='c'?G.startLevel(x,y):G.startMode(x); continue; }
  res(); const cx=P.x+48, feet=P.y+98; let its=S.items.filter(i=>!i.got); let tx,ty=1e9,boss=S.boss;
  its.sort((p,q)=>Math.abs(p.x-cx)-Math.abs(q.x-cx)); 
  if(its.length){tx=its[0].x;ty=its[0].baseY}
  else if(boss&&S.theme.meter&&!boss.befriended){tx=boss.x; ty=0; if(boss.type=='blackcat'&&boss.dizzy>0)tx=boss.x-150; if(boss.type=='vacuum'&&boss.s!='tired'){tx=cx<boss.x?boss.x-520:boss.x+320;ty=1e9}}
  else tx=S.goalX+100;
  // ride level: need ball for high items
  if(S.theme.ride&&!P.ride&&ty<250&&P.grounded&&feet>G.GROUND_Y-10){const b=S.bouncers.slice().sort((p,q)=>Math.abs(p.x-cx)-Math.abs(q.x-cx))[0];tx=b.x;ty=G.GROUND_Y-120}
  if(S.watch&&S.theme.sneaky&&S.watch.s!='sleep'&&P.grounded) continue;
  const d=tx-cx; if(Math.abs(d)>14&&!(P.ride&&ty<250&&Math.abs(d)<130&&Math.abs(P.vx)>110)) K[d>0?'right':'left']=true;
  if(P.grounded){ let j=false; if(ty<P.y+20&&Math.abs(d)<(S.theme.ride?(P.ride?(Math.abs(P.vx)<150?45:0):110):100)) j=true;
   if(!P.ride){ for(const h of S.hazards){const q=h.x-cx,cl=(P.vx-h.dir*h.speed)*Math.sign(q); if(Math.abs(q)<Math.max(mg,cl*(mg/290))&&cl>0||Math.abs(q)<80)j=true}
    for(const h of S.tangles)if(!h.gone){const q=h.x-cx;if(Math.abs(q)<mg+25&&q*P.vx>0)j=true}
    for(const h of S.shots){const q=h.x-cx;if(q>0&&q<150&&h.y>330)j=true}
    if(boss&&boss.type=='blackcat'&&!boss.befriended&&Math.abs(boss.x-cx)<190)j=true;
    if(boss&&boss.type=='vacuum'&&!boss.befriended&&Math.abs(boss.x-cx)<170)j=true;}
   if(j)G.pressJump(); } }
 return {won:false,tries,best,total:S.total,x:Math.round(P.x),s:S.time}; }'''
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1100,'height':900})
    g.on('pageerror',lambda e:print('ERR',e)); g.goto(OUT+'test.html',wait_until='domcontentloaded');g.wait_for_timeout(800)
    L=[('c',0,i) for i in range(5)]+[('c',1,i) for i in range(6)]+[('m',m,0) for m in('sneaky','cat-friends','christmas','new-year')]
    for l in L:
        print(l,[ (d[0],g.evaluate(BOT,dict(kind=l[0],x=l[1],y=l[2],diff=d,mult=0))) for d in('easy','normal','hard','impossible')])
    print(g.evaluate('JSON.stringify([G.save.coins,G.save.done])'))
