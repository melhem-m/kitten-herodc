import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
import threading,http.server,functools,subprocess,time
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(H,directory=OUTDIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
ps=subprocess.Popen(['node','-e','require("'+NM+'/peer").PeerServer({host:"127.0.0.1",port:9123,path:"/k"})']);time.sleep(2)
U='http://127.0.0.1:8124/test.html';LIB=open(NM+'/peerjs/dist/peerjs.min.js').read()
def route(c): c.route('**/peerjs@1.5.5/**',lambda r:r.fulfill(body=LIB,content_type='application/javascript',headers={'access-control-allow-origin':'*'})); c.add_init_script("window.__peerOpts={host:'127.0.0.1',port:9123,path:'/k',config:{iceServers:[]}}")
with S() as p:
  try:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns'])
    def pg(name,skin):
        c=b.new_context(viewport={'width':1100,'height':860});route(c);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(700);g.evaluate(f"G.save.name='{name}';G.save.skin='{skin}';G.save.skins.{skin}=1");return g
    a=pg('Host','king');e=pg('Guest','angel');a.click('#mulBtn');a.click('#netHost');a.wait_for_timeout(1500);code=a.inner_text('#netCode');print('code',code,a.inner_text('#netSay'))
    e.click('#mulBtn');e.fill('#netIn',code);e.click('#netForm button');e.wait_for_timeout(2500);print('guest:',e.inner_text('#netSay'),e.inner_text('#netList').replace('\n',' '))
    a.click('#netTeam');a.click('[data-ch="0"][data-i="0"]');a.wait_for_timeout(900);print('started',e.evaluate("G.state.theme&&G.state.theme.id"))
    e.evaluate("()=>{const i=G.state.items[0];G.player.x=i.x-48;G.player.y=360}");a.wait_for_timeout(900);print('items',a.evaluate("G.state.collected"),e.evaluate("G.state.collected"));a.locator('#stage').screenshot(path='q1.png')
    a.evaluate("()=>{G.state.items.forEach(i=>i.got=true);G.state.collected=G.state.total;G.player.x=G.state.goalX+40;G.player.y=360}");a.wait_for_timeout(1800);print('won',a.evaluate("G.state.won"),e.evaluate("G.state.won"))
    a.evaluate("G.startHunt(0)");a.wait_for_timeout(900);print('hunt',e.evaluate("G.GET().hunt&&G.GET().hunt.ps.map(p=>p.name+p.cat).join()"))
    a.evaluate("document.querySelector('#homeBtn').click()");a.click('#mulBtn');a.click('#netLeave');e.wait_for_timeout(1500);print('host left -> guest:',e.evaluate("[G.net.on,G.net.say].join()"))
    f=pg('X','daisy');f.goto(OUT+'test.html',wait_until='domcontentloaded');f.wait_for_timeout(700);a.click('#netHost');a.wait_for_timeout(1500);f.click('#mulBtn');f.fill('#netIn',a.inner_text('#netCode'));f.click('#netForm button');f.wait_for_timeout(2500);print('guest from a loaded file:',f.inner_text('#netSay'));f.click('#netLeave');f.keyboard.press('Escape');f.click('#mulBtn');f.fill('#netIn','QQQQQ');f.click('#netForm button');f.wait_for_timeout(9000);print('bad:',f.inner_text('#netSay'))
  finally: ps.kill()
  g=b.new_page(viewport={'width':1200,'height':880});g.on('pageerror',lambda e:print('ERR',e));g.goto(OUT+'test.html',wait_until='domcontentloaded');g.wait_for_timeout(800)
  g.evaluate("()=>{for(const k in G.POW)G.save.skins[k]=1;G.save.coins=5e6;G.save.xp=60000;G.store();G.renderHome()}");g.screenshot(path='q2.png',full_page=True)
  g.click('#shopBtn');g.wait_for_timeout(500);g.evaluate("document.querySelector('#shopSheet').style.cssText='position:absolute;bottom:auto'");g.screenshot(path='q3.png',full_page=True);g.evaluate("document.querySelector('#shopSheet').style.cssText=''");g.keyboard.press('Escape')
  print('powers:')
  print(g.evaluate('''()=>{const out=[];for(const id in G.POW){G.save.skin=id;G.save.diff="hard";G.startLevel(0,0);const S=G.state,P=G.player;for(let i=0;i<10;i++)G.update(1/60);const h0=S.maxHearts,sp=G.speedMult().toFixed(2);const hz0=S.hazards.length;let y0=P.y,miny=P.y;
   S.hazards.forEach(h=>{h.x=P.x+150;h.min=P.x+140;h.max=P.x+170});P.invuln=0;if(G.pow().act)G.usePower();let air=0,inv=0;for(let i=0;i<170;i++){if(i%18==0)G.pressJump();G.update(1/60);miny=Math.min(miny,P.y);if(!P.grounded)air++;if(P.invuln>0)inv++}
   out.push([id,"hearts",h0,"speed",sp,"hazards",hz0+">"+S.hazards.length,"rise",Math.round(y0-miny),"now",S.hearts+"/"+h0,"pets",S.pw.pets.length].join(" "))}return out.join("\\n")}'''))
  def shot(skin,js,n):
    g.evaluate(f"()=>{{G.save.skin='{skin}';G.wearSkin();G.save.diff='normal';{js};G.draw();G.state.playing=false}}");g.wait_for_timeout(120);g.screenshot(path=n,clip={'x':0,'y':60,'width':1200,'height':760})
  base="G.startLevel(0,0);const S=G.state,P=G.player;for(let i=0;i<30;i++)G.update(1/60);P.x=520;P.y=250;S.camX=100;G.usePower();"
  run=lambda n:f"for(let i=0;i<{n};i++)G.update(1/60)"
  shot('king',"G.startLevel(0,0);const P=G.player;G.keys.right=true;for(let i=0;i<110;i++)G.update(1/60);G.keys.right=false;G.usePower();G.update(1/60);G.update(1/60)",'r1.png')
  shot('santa',base+run(25),'r2.png');shot('candy',base+run(70),'r3.png');shot('piano',base+run(12),'r4.png')
  shot('pres',"G.startMode('gifts');const S=G.state,P=G.player;G.keys.right=true;for(let i=0;i<150;i++)G.update(1/60);G.keys.right=false;for(let i=0;i<200;i++)G.update(1/60)",'r5.png')
  shot('evil',"G.startMode('kparty');const S=G.state,P=G.player;for(let i=0;i<30;i++)G.update(1/60);P.x=420;S.camX=150;G.update(1/60)",'r6.png')
  print('gifts:',g.evaluate('''()=>["easy","normal","hard","impossible"].map(d=>{G.save.skin="daisy";G.save.diff=d;G.startMode("gifts");let tries=1;for(let f=0;f<60*900;f++){const S=G.state,P=G.player,K=G.keys;if(S.won)return d+" won tries "+tries+" sec "+Math.round(S.time)+" opened "+S.opened;if(S.lost){tries++;G.startMode("gifts");continue}K.left=K.right=false;const cx=P.x+48;const bad=S.gifts.filter(x=>x.bad&&Math.abs(x.x-cx)<120&&x.y>P.y-170);let tx=S.items[0].got?S.goalX+90:null;if(tx===null){const g=S.gifts.filter(x=>!x.bad&&x.down).sort((a,b)=>Math.abs(a.x-cx)-Math.abs(b.x-cx))[0];tx=g?g.x:cx}if(bad.length){const q=bad[0];if(q.down){if((tx-cx)*(q.x-cx)>0)G.pressJump()}else tx=cx+(q.x>cx?-200:200)}if(Math.abs(tx-cx)>12)K[tx>cx?"right":"left"]=true;G.update(1/60)}return d+" not won"}).join(" | ")'''))
  g.evaluate("()=>{G.save.skin='daisy';document.querySelector('#homeBtn').click()}");g.click('[data-ty]');g.wait_for_timeout(300)
  for i in range(12): g.locator('#tyCv').click(position={'x':580,'y':420})
  g.click('[data-tyb="0"]');print('tycoon',g.inner_text('#tyFish'),g.inner_text('#tyRate'),g.evaluate("G.save.flags.tycoon"));g.evaluate("()=>{G.save.ty.o=[6,4,3,2,2,1,1,1,1,1];G.save.ty.f=250000;G.openTy()}");g.wait_for_timeout(1500);g.click('[data-tyb="3"]');g.screenshot(path='r7.png');g.keyboard.press('Escape');g.wait_for_timeout(300);g.evaluate("G.save.ty.at-=3600e3;G.store()");g.reload(wait_until='domcontentloaded');g.wait_for_timeout(700);g.click('[data-ty]');print('after reload:',g.inner_text('#tySay'),g.evaluate("G.save.ty.o.join()"));g.keyboard.press('Escape')
  g.click('#meBtn');g.fill('[data-fam=curly]','Zed');g.keyboard.press('Escape');g.click('#shopBtn');print('named',g.evaluate("[...document.querySelectorAll('.skin b')].map(x=>x.textContent).filter(x=>/Zed/.test(x)).join()"),'| stamps pass',g.inner_text('#passList').replace('\n',' ')[-60:])
