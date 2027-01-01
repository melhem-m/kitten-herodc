import os; HERE=os.path.dirname(os.path.abspath(__file__)); OUTDIR=os.path.join(HERE,'..','out'); OUT='file://'+os.path.realpath(OUTDIR)+'/'; NM=os.path.join(HERE,'node_modules'); os.makedirs(os.path.join(HERE,'shots'),exist_ok=True); os.chdir(os.path.join(HERE,'shots'))
from playwright.sync_api import sync_playwright as S
import threading,http.server,functools,subprocess,time,os
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8125),functools.partial(H,directory=OUTDIR));threading.Thread(target=srv.serve_forever,daemon=True).start()
open('/tmp/relay.log','w');ps=subprocess.Popen(['node',os.path.join(HERE,'relay.cjs')]);time.sleep(2)
LIB=open(NM+'/peerjs/dist/peerjs.min.js').read()
with S() as p:
  try:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns'])
    def pg(name,mode):
        c=b.new_context(viewport={'width':1100,'height':860})
        if mode!='nolib': c.route('**/peerjs@1.5.5/**',lambda r:r.fulfill(body=LIB,content_type='application/javascript',headers={'access-control-allow-origin':'*'}))
        c.add_init_script("window.__relays=['%s','ws://127.0.0.1:9999/mqtt'];window.__peerOpts={host:'127.0.0.1',port:9123,path:'/k',config:{iceServers:[]%s}}"%('ws://127.0.0.1:9200/mqtt' if mode!='norelay' else 'ws://127.0.0.1:9998/mqtt', ",iceTransportPolicy:'relay'" if mode=='blocked' else ''))
        g=c.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://127.0.0.1:8125/test.html',wait_until='domcontentloaded');g.wait_for_timeout(700);g.evaluate(f"G.save.name='{name}'");g.click('#mulBtn');return g
    def join(h,g,label):
        h.click('#netHost');h.wait_for_selector('#netOn:not([hidden])',timeout=20000);code=h.inner_text('#netCode');g.fill('#netIn',code);t=time.time();g.click('#netForm button')
        g.wait_for_function("G.net.ps.length>=2||!/Connecting|Looking/.test(G.net.say)",timeout=25000);print(label,'| %.1fs'%(time.time()-t),'|',g.inner_text('#netSay'),'| via',g.evaluate("G.net.r&&G.net.r.via()"),'| host sees',h.evaluate("G.net.ps.map(p=>p.n).join()"));return code
    for m in('normal','blocked','nolib','norelay'):
        h=pg('Host',m);g=pg('Guest',m);code=join(h,g,m)
        h.click('#netTeam');h.click('[data-ch="0"][data-i="0"]');h.wait_for_timeout(1300);print('   started',g.evaluate("G.state.theme&&G.state.theme.id"),end=' ')
        g.evaluate("()=>{const i=G.state.items[0];G.player.x=i.x-48;G.player.y=360}");h.wait_for_timeout(900);print('items',h.evaluate("G.state.collected"),g.evaluate("G.state.collected"),end=' ')
        g.evaluate("()=>{G.keys.right=true}");h.wait_for_timeout(1200);g.evaluate("()=>{G.keys.right=false}");h.wait_for_timeout(700);print('pos diff',h.evaluate("Object.values(G.net.view).map(v=>Math.round(v.x)).join()"),round(g.evaluate("G.player.x")),end=' ')
        h.evaluate("()=>{G.state.items.forEach(i=>i.got=true);G.state.collected=G.state.total;G.player.x=G.state.goalX+40;G.player.y=360}");h.wait_for_timeout(1800);print('won',h.evaluate("G.state.won"),g.evaluate("G.state.won"))
        if m=='blocked':
            x=pg('Third','blocked');x.fill('#netIn',code);x.click('#netForm button');x.wait_for_timeout(7000);h.evaluate("document.querySelector('#homeBtn').click()");print('   3 players',x.evaluate("G.net.ps.map(p=>p.n).join()"),g.evaluate("G.net.ps.map(p=>p.n).join()"));h.evaluate("G.startHunt(1)");x.wait_for_timeout(1200);print('   hunt',[q.evaluate("G.GET().hunt&&G.GET().hunt.ps.map(p=>p.name+p.cat).join()") for q in(h,g,x)])
            g.context.close();h.wait_for_timeout(18000);print('   after tablet closed:',h.evaluate("G.net.ps.map(p=>p.n).join()"));h.evaluate("()=>{document.querySelector('#homeBtn').click();document.querySelector('#netLeave').click()}");x.wait_for_timeout(1500);print('   host left ->',x.evaluate("G.net.say"))
        h.context.close()
        if m!='blocked':g.context.close()
    g=pg('X','normal');g.fill('#netIn','QQQQQ');t=time.time();g.click('#netForm button');g.wait_for_function("!/Connecting/.test(G.net.say)",timeout=25000);print('bad code %.0fs'%(time.time()-t),g.inner_text('#netSay'))
  finally: ps.kill()
print('relay log sample:',open('/tmp/relay.log').read().split('\n')[3][:110])
