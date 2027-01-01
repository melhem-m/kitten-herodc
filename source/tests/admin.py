import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
import threading,http.server,functools,subprocess,time
# The test game has its own test key. Its answers are: alpha, beta car, gamma, delta 4, one (or two)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8126),functools.partial(H,directory=OUTDIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
ps=subprocess.Popen(['node',os.path.join(HERE,'relay.cjs')]);time.sleep(2);LIB=open(NM+'/peerjs/dist/peerjs.min.js').read()
with S() as p:
  try:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns'])
    def pg(name):
        c=b.new_context(viewport={'width':1100,'height':860});c.route('**/peerjs@1.5.5/**',lambda r:r.fulfill(body=LIB,content_type='application/javascript',headers={'access-control-allow-origin':'*'}))
        c.add_init_script("window.__relays=['ws://127.0.0.1:9200/mqtt'];window.__peerOpts={host:'127.0.0.1',port:9123,path:'/k',config:{iceServers:[]}}")
        g=c.new_page();g.on('pageerror',lambda e:print('ERR',name,e));g.goto('http://127.0.0.1:8126/test.html',wait_until='domcontentloaded');g.wait_for_timeout(700);g.evaluate(f"G.save.name='{name}'");return g
    def quiz(g,a):
        g.click('#shopBtn');g.click('#admOpen')
        for x in a: g.fill('#admA',x);g.click('#admForm button[type=submit]')
        g.click('[data-admcheck]');g.wait_for_function("!/Checking/.test(document.querySelector('#admQuiz').textContent)",timeout=30000);g.wait_for_timeout(200)
    def do(g,sel): g.click('#admPanel '+sel);g.wait_for_timeout(120)
    w=pg('Wrong');quiz(w,['alpha','beta','gamma','delta 4','three']);print('wrong answer:',w.inner_text('#admQuiz'),w.evaluate("[G.save.adm,G.isAdmin()].join()"));w.click('#admBack');w.reload();w.wait_for_timeout(700);w.click('#shopBtn');print('  after reload button hidden:',w.evaluate("document.querySelector('#admOpen').hidden"));w.keyboard.press('Escape')
    a=pg('Boss');t=time.time();quiz(a,['ALPHA ','Beta','gamma','DELTA u','TWO']);print('right answers: admin',a.evaluate("G.isAdmin()"),'%.1fs'%(time.time()-t));a.screenshot(path='adm1.png',full_page=True)
    a.fill('#admDc','2500');do(a,'[data-adm=dc]');do(a,'[data-adm=skin]');a.fill('#admLv','50');do(a,'[data-adm=lv]');print('me:',a.evaluate("[G.save.coins,Object.keys(G.save.skins).length,G.lvInfo().lv].join()"))
    a.select_option('#admRank','6');do(a,'[data-adm=rank]');print('gold:',a.evaluate("G.lvInfo().lv"));do(a,'[data-inf=admDc]');do(a,'[data-adm=dc]');do(a,'[data-inf=admLv]');do(a,'[data-adm=lv]');print('infinite:',a.inner_text('#meLv'),a.evaluate("document.querySelector('.coinVal').textContent"))
    print('level maths ok:',a.evaluate("()=>{const k=G.save.xp;let bad=0;for(const x of [0,99,100,224,225,5000,123456,9999999]){G.save.xp=x;let l=1,y=x;while(y>=100+(l-1)*25){y-=100+(l-1)*25;l++}const L=G.lvInfo();if(L.lv!==l||L.xp!==y)bad++}G.save.xp=k;return bad===0}"));a.click('#admBack')
    # one room
    g=pg('Guest');a.click('#mulBtn');a.click('#netHost');a.wait_for_selector('#netOn:not([hidden])');code=a.inner_text('#netCode');g.click('#mulBtn');g.fill('#netIn',code);g.click('#netForm button');g.wait_for_function("G.net.ps.length>=2",timeout=25000)
    a.click('#netTeam');a.click('[data-ch="0"][data-i="0"]');a.wait_for_timeout(1000);a.click('#admBtn');a.select_option('#admWho',label='Guest');a.fill('#admDc','777');c0=g.evaluate("G.save.coins");do(a,'[data-adm=dc]');a.select_option('#admSkin','king');do(a,'[data-adm=skin]');a.wait_for_timeout(900)
    print('guest got',g.evaluate("G.save.coins")-c0,'DC, king',g.evaluate("G.save.skins.king"),'|',g.inner_text('#admSay'))
    do(a,'[data-adm=fz][data-x="1"]');a.wait_for_timeout(700);x0=g.evaluate("G.player.x");g.evaluate("G.keys.right=true");g.wait_for_timeout(700);print('frozen moved',round(g.evaluate("G.player.x")-x0));do(a,'[data-adm=fz][data-x="0"]');g.wait_for_timeout(1200);print('unfrozen moved',round(g.evaluate("G.player.x")-x0));g.evaluate("G.keys.right=false")
    do(a,'[data-adm=ko]');a.wait_for_timeout(600);print('knocked out to',round(g.evaluate("G.player.x")));a.fill('#admN','7');do(a,'[data-adm=boss]');a.wait_for_timeout(900);print('bosses host/guest',a.evaluate("G.A.boss.length+G.A.q.length"),g.evaluate("G.A.boss.length+G.A.q.length"))
    a.select_option('#admW','dc');a.fill('#admX','3');do(a,'[data-adm=mult]');a.fill('#admText','hi call 050 123 4567 or www.bad.com');do(a,'[data-adm=say]');a.wait_for_timeout(600);print('guest dc mult',g.evaluate("G.aMult('dc')"),'| text:',a.evaluate("G.cleanSay('hi call 050 123 4567 or www.bad.com')"))
    # all servers, and forged commands
    o=pg('Stranger');o.wait_for_timeout(3500);print('connected to all servers:',a.evaluate("G.worldUp()"),o.evaluate("G.worldUp()"));a.select_option('#admAll','all');a.select_option('#admEv','galaxy');do(a,'[data-adm=ev][data-world]');do(a,'[data-adm=rain][data-w=dc][data-x="1"]');a.wait_for_timeout(900);print('stranger event',o.evaluate("G.A.ev&&G.A.ev.k"),'rain',o.evaluate("G.A.rain.dc>0"),'mult stays 1:',o.evaluate("G.aMult('dc')"))
    print('forged command ignored:',o.evaluate("""async()=>{const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign']);G.A.key=await crypto.subtle.exportKey('jwk',k.privateKey);const m=await G.signCmd({k:'say',x:'hacked',t:Date.now(),id:'zz',rm:'WORLD'});const n=G.A.say.length;G.adminGet(m,'WORLD');await new Promise(r=>setTimeout(r,300));return G.A.say.length===n}"""))
    print('not an admin:',o.evaluate("G.isAdmin()"))
    a.click('#admBack');a.evaluate("document.querySelector('#homeBtn').click()");a.click('#admHome');a.select_option('#admWho',label='Guest');do(a,'[data-adm=ban]');do(a,'[data-adm=ban]');a.wait_for_timeout(1500);print('ban:',g.evaluate("[G.net.on,G.net.say].join()"),'| host sees',a.evaluate("G.net.ps.map(p=>p.n).join()"))
    g.evaluate("document.querySelectorAll('.sheet').forEach(s=>s.classList.remove('on'))");g.click('#mulBtn');g.fill('#netIn',code);g.click('#netForm button');g.wait_for_timeout(3500);print('  tries to come back:',g.evaluate("[G.net.on,G.net.say].join()"));print('  unban button:',a.inner_text('#admBans'));do(a,'[data-unban]');a.wait_for_timeout(500);g.click('#netForm button');g.wait_for_timeout(3000);print('  after unban:',g.evaluate("G.net.on"))
    # pictures and balance, alone
    s=pg('Solo')
    def shot(js,n): s.evaluate("()=>{G.A.mult={};G.A.rain={};G.A.ev=null;G.save.skin='daisy';G.save.diff='normal';G.startLevel(0,0);const S=G.state,P=G.player;const run=n=>{for(let i=0;i<n;i++)G.update(1/60)};%s;G.draw();S.playing=false}"%js);s.wait_for_timeout(150);s.screenshot(path=n,clip={'x':0,'y':50,'width':1100,'height':700})
    for i,e in enumerate(['candy','slime','alien','galaxy','cats']): shot("G.adminDo({k:'ev',x:'%s',rm:'ME'});run(170)"%e,'ev%d.png'%i)
    shot("G.adminDo({k:'boss',w:'vroom',x:1});G.adminDo({k:'boss',w:'cb-king',x:1});G.adminDo({k:'boss',w:'black',x:40});P.x=500;run(70)",'ev5.png');shot("G.adminDo({k:'rain',w:'dc',x:1});G.adminDo({k:'rain',w:'stamp',x:1});G.adminDo({k:'mult',w:'dc',x:5});run(180)",'ev6.png');shot("run(30);G.adminDo({k:'fz',x:1,to:'me'});run(20)",'ev7.png')
    print('bosses can be beaten:',s.evaluate("""()=>{G.A.fz=0;G.A.q=[];G.save.diff='normal';G.save.skin='daisy';G.startLevel(0,0);const S=G.state,P=G.player,K=G.keys;G.adminDo({k:'boss',w:'cb-ninja',x:3});let f=0;for(;f<60*120;f++){const b=G.A.boss.filter(b=>!b.done)[0];if(S.lost)return 'lost at '+Math.round(f/60)+'s, left '+G.A.boss.length;if(!G.A.boss.length&&f>60)return 'won in '+Math.round(f/60)+'s hearts '+S.hearts;K.left=K.right=false;if(b){const d=b.x-P.x-48;if(Math.abs(d)<230&&P.grounded)G.pressJump();if(!P.grounded&&Math.abs(d)>10)K[d>0?'right':'left']=true}G.update(1/60)}return 'timeout'}"""))
  finally: ps.kill()
