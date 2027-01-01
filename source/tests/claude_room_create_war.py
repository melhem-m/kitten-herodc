import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
import threading,http.server,functools
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(H,directory=OUTDIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
MOCK='''window.claude={use:async n=>{ if(n!=="room") return null; const id=Math.random().toString(36).slice(2);
 return {join:async name=>{const bc=new BroadcastChannel(name);let mine={},ps={},h=[];const list=()=>[{peer:id,sameTab:true,isMe:true,kind:"viewer",presence:mine},...Object.entries(ps).map(([p,v])=>({peer:p,sameTab:false,isMe:true,kind:"viewer",presence:v}))];
 const fire=()=>h.forEach(f=>f({peers:list()}));const send=()=>bc.postMessage({id,p:mine});bc.onmessage=e=>{if(e.data.bye){delete ps[e.data.id]}else{const n=!(e.data.id in ps);ps[e.data.id]=e.data.p;if(n)send()}fire()};
 return {presence:async p=>{mine=JSON.parse(JSON.stringify({...mine,...p}));for(const k in mine)if(mine[k]===null)delete mine[k];if(JSON.stringify(mine).length>4096)console.log("TOO BIG");send();setTimeout(fire)},onPeers:f=>{h.push(f);setTimeout(fire);return()=>{h=h.filter(x=>x!==f)}},peers:list,leave:async()=>{bc.postMessage({id,bye:1});bc.close()}}}} }};'''
U='http://127.0.0.1:8123/test.html'
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    c=b.new_context(viewport={'width':1100,'height':860});c.add_init_script(MOCK)
    def pg():
        g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:'BIG' in m.text and print(m.text));g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(800);return g
    a=pg();e=pg();a.evaluate("G.save.name='Max';G.save.skin='super'");e.evaluate("G.save.name='Ada';G.save.skin='ribbon';G.save.slot=''")
    def open_mul(g): g.bring_to_front();g.click('#mulBtn')
    open_mul(a);a.click('#netHost');a.wait_for_timeout(500);code=a.inner_text('#netCode');open_mul(e);e.fill('#netIn',code.lower());e.click('#netForm button');e.wait_for_timeout(700)
    print('lobby',code,'|',e.inner_text('#netSay'),'|',e.inner_text('#netList').replace('\n',' '));e.screenshot(path='k1.png')
    a.bring_to_front();a.click('#netTeam');a.click('[data-ch="0"][data-i="0"]');a.wait_for_timeout(600);print('guest started',e.evaluate("[G.state.playing,G.state.theme&&G.state.theme.id].join()"))
    e.evaluate("()=>{const i=G.state.items[0];G.player.x=i.x-48;G.player.y=360}");e.bring_to_front();e.wait_for_timeout(900);a.bring_to_front();a.wait_for_timeout(700)
    print('items host/guest',a.evaluate("G.state.collected"),e.evaluate("G.state.collected"));a.locator('#stage').screenshot(path='k2.png')
    a.evaluate("()=>{G.state.items.forEach(i=>i.got=true);G.state.collected=G.state.total;G.player.x=G.state.goalX+40}");a.wait_for_timeout(1500);e.bring_to_front();e.wait_for_timeout(1500);print('both won',a.evaluate("G.state.won"),e.evaluate("G.state.won"),'|',e.inner_text('#endingBtns'),'|',a.inner_text('#endingBtns').replace('\n','/'))
    a.bring_to_front();a.evaluate("G.startHunt(0)");a.wait_for_timeout(500);a.locator('#stage').screenshot(path='k3.png');e.bring_to_front()
    print('hunt roles',a.evaluate("G.GET().hunt.ps.map(p=>p.name+(p.cat?'*':'')+(p.me?'(me)':'')).join()"),e.evaluate("G.GET().hunt.ps.map(p=>p.name+(p.cat?'*':'')+(p.me?'(me)':'')).join()"))
    e.keyboard.down('ArrowLeft');e.wait_for_timeout(330);e.keyboard.up('ArrowLeft');e.evaluate("()=>{const q=G.GET().hunt.ps[1];q.x=345;q.y=462;q.vx=0;q.still=0}");e.wait_for_timeout(900);e.locator('#stage').screenshot(path='k4.png');a.bring_to_front();a.wait_for_timeout(400)
    print('hid seen by cat device',a.evaluate("String(G.GET().hunt.ps[1].hid&&G.GET().hunt.ps[1].hid.type)"));a.evaluate("G.GET().hunt.t=.05");a.wait_for_timeout(300);a.evaluate("()=>{const q=G.GET().hunt.ps[0];q.x=345;q.vx=0;q.still=0}");a.wait_for_timeout(1700);e.bring_to_front();e.wait_for_timeout(1100)
    print('result',a.inner_text('#winTitle'),'/',e.inner_text('#winTitle'))
    e.evaluate("[...document.querySelectorAll('#endingBtns button')].pop().click()");open_mul(e);e.click('#netLeave');a.bring_to_front();a.wait_for_timeout(300);print('after leave',a.evaluate("G.net.ps.length"))
    f=pg();open_mul(f);f.fill('#netIn','ZZZZ');f.click('#netForm button');f.wait_for_timeout(6500);print('bad code:',f.inner_text('#netSay'))
    # solo features
    g=b.new_context(viewport={'width':1100,'height':860}).new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(800)
    g.evaluate("()=>{const d=G.dayPlay();d.s=905;G.save.coins=5000;G.renderHome()}");print('gift badge',g.inner_text('#giftBadge'));g.click('#giftBtn');g.click('[data-gift="0"]');g.click('[data-gift="2"]');print('coins',g.inner_text('#giftSheet .coinVal'));g.screenshot(path='g1.png');g.click('#giftSheet [data-close]')
    g.click('#makeBtn');g.click('#newLv');
    def put(t,x,y): g.click(f'[data-tool="{t}"]');g.evaluate(f"document.querySelector('.edwrap').scrollLeft={x}/1.5-400");bx=g.locator('#edCv').bounding_box();g.mouse.click(bx['x']+x/1.5,bx['y']+y/1.5)
    for q in [(2,1000,300),(3,1700,400),(4,600,400),(5,1300,400),(6,620,300),(7,1900,400),(9,2300,400)]: put(*q)
    g.wait_for_timeout(200);print('things',g.evaluate("G.state.total"),g.inner_text('#edDcV'));g.fill('#edName','Daisy <b>run');g.evaluate("()=>{const r=document.querySelector('#edDc');r.value=r.max;r.dispatchEvent(new Event('input'))}");g.evaluate("document.querySelector('.edwrap').scrollLeft=250");g.screenshot(path='g2.png')
    g.click('#edTest');g.wait_for_timeout(500);g.evaluate("()=>{G.player.x=1900;G.player.invuln=5;G.state.camX=1500}");g.wait_for_timeout(500);g.locator('#stage').screenshot(path='g3.png')
    c0=g.evaluate("G.save.coins");g.evaluate("G.winLevel()");print('created pays',g.evaluate("G.save.coins")-c0,g.evaluate("G.save.levels[0].w"));g.wait_for_timeout(900);print(g.inner_text('#winTitle'),g.inner_text('#endingBtns').replace('\n','/'));g.click('#endingBtns button:nth-child(2)');g.wait_for_timeout(200);print(g.inner_text('#madeList').replace('\n',' '));g.click('#makeSheet [data-close]')
    g.click('[data-mode="war"]');g.click('[data-mode="war"]');g.wait_for_timeout(400);g.evaluate("()=>{const w=G.GET().war;w.e=100;[0,1,2,3].forEach(i=>{w.e=100;G.send(0,i);G.send(1,i)});for(let i=0;i<60;i++)G.updateWar(1/60)}");g.wait_for_timeout(300);g.screenshot(path='g4.png')
    SIM='''(d)=>{G.save.diff=d;G.startMode("war");const s=[0,0];for(let f=0;f<60*900;f++){const w=G.GET().war;if(G.state.won||G.state.lost)break;const o=[3,2,1];if(f%20==0)G.send(0,o[(f/20>>2)%3]);G.updateWar(1/60)}return [G.state.won,G.GET().war.cats,G.GET().war.dogs,Math.round(G.state.time)]}'''
    for d in('easy','normal','hard','impossible','crazy'):print('war',d,g.evaluate(SIM,d))
    HB='''(d)=>{G.save.diff=d;const S=G.state,P=G.player,K=G.keys;G.startMode("sneaky2");let tries=1,safe=300;for(let f=0;f<60*1500;f++){if(S.won)return{won:1,tries,sec:Math.round(S.time)};if(S.lost){tries++;safe=290+Math.random()*200;if(tries>60)return{won:0,tries};G.startMode("sneaky2")}
      K.left=K.right=false;const cx=P.x+48,up=P.y+98<G.GROUND_Y-120;const it=S.items.filter(i=>!i.got).sort((a,b)=>a.x-b.x)[0];const tx=it?it.x:S.goalX+100;const gs=S.guards;
      const risk=x=>gs.some(q=>{const dx=(x-q.x)*q.dir;const w=(x-q.x)*-q.dir;return (dx>-60&&dx<safe)||Math.abs(x-q.x)<110||(q.wait>0&&q.wait<.5&&w>-60&&w<safe)});
      const step=tx>cx?1:-1;const h=S.hides.slice().sort((a,b)=>Math.abs(a.x-cx)-Math.abs(b.x-cx))[0];
      if(up){ if(it&&Math.abs(tx-cx)<60){} else if(!risk(cx+step*150)&&!risk(cx+step*60))K[step>0?"right":"left"]=true;}
      else if(risk(cx+step*110)||risk(cx)){const d=h.x-cx;if(Math.abs(d)>16)K[d>0?"right":"left"]=true}
      else{K[step>0?"right":"left"]=true;if(it&&it.baseY<300&&Math.abs(tx-cx)<70)G.pressJump()}
      G.update(1/60)}return{won:0,tries,t:S.time,col:S.collected}}'''
    for d in('easy','normal','hard'):print('sneaky2',d,g.evaluate(HB,d))
    g.evaluate("()=>{G.save.diff='normal';G.startMode('sneaky2');for(let i=0;i<30;i++)G.update(1/60);const h=G.state.hides[1];G.player.x=h.x-48;G.player.vx=0;G.state.camX=150;G.state.guards[0].x=870;G.state.guards[0].dir=-1}");g.wait_for_timeout(350);g.locator('#stage').screenshot(path='g5.png')
    g.evaluate("()=>{G.startMode('cb-chonk');for(let i=0;i<40;i++)G.update(1/60);G.player.x=300;G.state.boss.x=800;G.state.camX=60;G.state.waves=[{x:600,d:-1}];G.state.boss.s='tired';G.state.boss.t=3}");g.wait_for_timeout(200);g.locator('#stage').screenshot(path='g6.png')
    g.evaluate("()=>{G.save.xp=14000;document.querySelector('#homeBtn').click()}");g.wait_for_timeout(200);g.screenshot(path='g7.png');g.click('#meBtn');g.wait_for_timeout(200);g.evaluate("document.querySelector('#meSheet').scrollTop=330");g.screenshot(path='g8.png')
